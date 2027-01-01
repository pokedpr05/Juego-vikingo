package ve.brumafjord.juego;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Partidas por wifi: un teléfono abre la partida y los demás la encuentran en la misma red.
 * Los mensajes son líneas de texto por TCP; la búsqueda usa UDP. No depende de Android,
 * así que se puede probar en cualquier Java.
 */
final class Red {
    static final int PUERTO = 47777;
    static final int PUERTO_UDP = 47778;
    private static final String SALUDO = "BRUMAFJORD";
    private static final String PREGUNTA = "BRUMAFJORD?";
    private static final String RESPUESTA = "BRUMAFJORD!";
    private static final int TOPE_LINEA = 16 << 20;
    private static final long TOPE_COLA = 24L << 20;

    /** Una conexión con otro teléfono: un hilo lee y otro escribe. */
    private final class Enlace {
        final int id;
        final Socket s;
        final LinkedBlockingQueue<byte[]> salida = new LinkedBlockingQueue<>();
        final AtomicLong pendiente = new AtomicLong();
        volatile boolean vivo = true;

        Enlace(int id, Socket s) {
            this.id = id;
            this.s = s;
        }

        void enviar(byte[] b) {
            if (!vivo) return;
            if (pendiente.addAndGet(b.length) > TOPE_COLA) {
                cerrar("se quedo sin responder");
                return;
            }
            salida.add(b);
        }

        void escribe() {
            try {
                OutputStream o = s.getOutputStream();
                ByteArrayOutputStream junta = new ByteArrayOutputStream(8192);
                while (vivo) {
                    byte[] b = salida.poll(1, TimeUnit.SECONDS);
                    if (b == null) continue;
                    junta.reset();
                    do {
                        junta.write(b, 0, b.length);
                        pendiente.addAndGet(-b.length);
                    } while (junta.size() < 65536 && (b = salida.poll()) != null);
                    junta.writeTo(o);
                    o.flush();
                }
            } catch (IOException | InterruptedException e) {
                cerrar("se corto la conexion");
            }
        }

        void lee(InputStream in) {
            try {
                ByteArrayOutputStream l = new ByteArrayOutputStream(4096);
                byte[] b = new byte[16384];
                int n;
                while (vivo && (n = in.read(b)) > 0) {
                    int ini = 0;
                    for (int i = 0; i < n; i++) {
                        if (b[i] != '\n') continue;
                        l.write(b, ini, i - ini);
                        ini = i + 1;
                        recibe(id, new String(l.toByteArray(), StandardCharsets.UTF_8));
                        l.reset();
                    }
                    l.write(b, ini, n - ini);
                    if (l.size() > TOPE_LINEA) break;
                }
            } catch (IOException e) {
                // el cierre de abajo avisa
            }
            cerrar("se corto la conexion");
        }

        void cerrar(String motivo) {
            synchronized (this) {
                if (!vivo) return;
                vivo = false;
            }
            try {
                s.close();
            } catch (IOException e) {
                // ya estaba cerrado
            }
            if (enlaces.remove(id, this)) aviso(id, "-" + motivo);
        }
    }

    private final Map<Integer, Enlace> enlaces = new ConcurrentHashMap<>();
    private final LinkedBlockingQueue<String> entrada = new LinkedBlockingQueue<>();
    private final AtomicLong enEntrada = new AtomicLong();
    private final Map<String, String> halladas = new ConcurrentHashMap<>();
    private volatile ServerSocket servidor;
    private volatile DatagramSocket oreja;
    private volatile DatagramSocket busca;
    private volatile String anuncio = "";
    private volatile int maximo = 3;
    private volatile int turno;

    // ---------- Anfitrión ----------
    /** Abre la partida. Devuelve el puerto, o 0 si no se pudo. */
    synchronized int abrir(String info, int invitados) {
        cerrar();
        maximo = invitados;
        anuncio = info;
        ServerSocket sv = null;
        for (int p = PUERTO; p < PUERTO + 6 && sv == null; p++) {
            try {
                sv = new ServerSocket();
                sv.setReuseAddress(true);
                sv.bind(new InetSocketAddress(p));
            } catch (IOException e) {
                cierra(sv);
                sv = null;
            }
        }
        if (sv == null) return 0;
        final ServerSocket s = servidor = sv;
        hilo("red-puerta", () -> atiende(s));
        try {
            DatagramSocket d = new DatagramSocket(null);
            d.setReuseAddress(true);
            d.bind(new InetSocketAddress(PUERTO_UDP));
            d.setBroadcast(true);
            oreja = d;
            hilo("red-oreja", () -> responde(d, s.getLocalPort()));
        } catch (IOException e) {
            // sin búsqueda automática: todavía se puede entrar con la dirección
        }
        return s.getLocalPort();
    }

    void anunciar(String info) {
        anuncio = info;
    }

    private void atiende(ServerSocket sv) {
        int sig = 1;
        while (!sv.isClosed()) {
            try {
                Socket s = sv.accept();
                final int id = sig++;
                hilo("red-" + id, () -> recibeInvitado(id, s, sv));
            } catch (IOException e) {
                return;
            }
        }
    }

    private void recibeInvitado(int id, Socket s, ServerSocket sv) {
        try {
            prepara(s);
            s.setSoTimeout(5000);
            InputStream in = new BufferedInputStream(s.getInputStream(), 16384);
            StringBuilder l = new StringBuilder();
            int c;
            while ((c = in.read()) >= 0 && c != '\n' && l.length() < 64) l.append((char) c);
            if (!SALUDO.contentEquals(l)) {
                s.close();
                return;
            }
            s.setSoTimeout(0);
            Enlace e = new Enlace(id, s);
            synchronized (this) {
                if (servidor != sv) {
                    s.close();
                    return;
                }
                if (enlaces.size() >= maximo) {
                    s.getOutputStream().write("LLENA\n".getBytes(StandardCharsets.UTF_8));
                    s.close();
                    return;
                }
                enlaces.put(id, e);
            }
            s.getOutputStream().write("PASA\n".getBytes(StandardCharsets.UTF_8));
            aviso(id, "+" + s.getInetAddress().getHostAddress());
            hilo("red-sale-" + id, e::escribe);
            e.lee(in);
        } catch (IOException e) {
            cierra(s);
        }
    }

    /** Contesta a quien busca partidas y además se anuncia solo cada segundo y medio. */
    private void responde(DatagramSocket d, int puerto) {
        byte[] b = new byte[512];
        long ult = 0;
        try {
            d.setSoTimeout(500);
        } catch (IOException e) {
            return;
        }
        while (!d.isClosed()) {
            byte[] r = (RESPUESTA + puerto + "|" + anuncio).getBytes(StandardCharsets.UTF_8);
            if (System.currentTimeMillis() - ult > 1500) {
                ult = System.currentTimeMillis();
                for (InetAddress a : difusion()) manda(d, r, a, PUERTO_UDP + 1);
            }
            try {
                DatagramPacket p = new DatagramPacket(b, b.length);
                d.receive(p);
                if (PREGUNTA.equals(new String(b, 0, p.getLength(), StandardCharsets.UTF_8))) manda(d, r, p.getAddress(), p.getPort());
            } catch (IOException e) {
                // tiempo agotado o socket cerrado: el while decide
            }
        }
    }

    // ---------- Invitado ----------
    /** Empieza o termina de buscar partidas en la red. */
    synchronized void buscar(boolean si) {
        cierra(busca);
        busca = null;
        halladas.clear();
        if (!si) return;
        DatagramSocket d;
        try {
            d = new DatagramSocket(null);
            d.setReuseAddress(true);
            d.bind(new InetSocketAddress(PUERTO_UDP + 1));
        } catch (IOException e) {
            try {
                d = new DatagramSocket();
            } catch (IOException x) {
                return;
            }
        }
        final DatagramSocket s = d;
        try {
            s.setBroadcast(true);
        } catch (IOException e) {
            // seguimos con el barrido una a una
        }
        busca = s;
        hilo("red-escucha", () -> escucha(s));
        hilo("red-pregunta", () -> pregunta(s));
    }

    private void escucha(DatagramSocket d) {
        byte[] b = new byte[2048];
        while (!d.isClosed()) {
            try {
                DatagramPacket p = new DatagramPacket(b, b.length);
                d.receive(p);
                String t = new String(b, 0, p.getLength(), StandardCharsets.UTF_8);
                int q = t.indexOf('|');
                if (!t.startsWith(RESPUESTA) || q < 0) continue;
                String k = p.getAddress().getHostAddress() + ":" + Integer.parseInt(t.substring(RESPUESTA.length(), q));
                if (d == busca) halladas.put(k, System.currentTimeMillis() + "|" + t.substring(q + 1));
            } catch (IOException | NumberFormatException e) {
                // paquete ajeno o socket cerrado
            }
        }
    }

    /** Pregunta por difusión y, como hay routers que la bloquean, también casa por casa. */
    private void pregunta(DatagramSocket d) {
        byte[] m = PREGUNTA.getBytes(StandardCharsets.UTF_8);
        for (int v = 0; !d.isClosed(); v++) {
            for (InetAddress a : difusion()) manda(d, m, a, PUERTO_UDP);
            if (v % 3 == 0) {
                for (Inet4Address yo : propias()) {
                    byte[] ip = yo.getAddress();
                    for (int i = 1; i < 255 && !d.isClosed(); i++) {
                        ip[3] = (byte) i;
                        try {
                            manda(d, m, InetAddress.getByAddress(ip), PUERTO_UDP);
                            if (i % 32 == 0) Thread.sleep(4);
                        } catch (IOException e) {
                            break;
                        } catch (InterruptedException e) {
                            return;
                        }
                    }
                }
            }
            try {
                Thread.sleep(1200);
            } catch (InterruptedException e) {
                return;
            }
        }
    }

    /** Líneas «dirección|información» de las partidas vistas hace poco. */
    String halladas() {
        StringBuilder o = new StringBuilder();
        long ya = System.currentTimeMillis();
        for (Map.Entry<String, String> e : halladas.entrySet()) {
            int q = e.getValue().indexOf('|');
            if (ya - Long.parseLong(e.getValue().substring(0, q)) > 7000) halladas.remove(e.getKey());
            else o.append(e.getKey()).append(e.getValue().substring(q)).append('\n');
        }
        return o.toString();
    }

    /** Entra en una partida; el resultado llega por {@link #leer()} con el número 0. */
    synchronized void unir(String dir) {
        cerrar();
        buscar(false);
        final int vez = ++turno;
        hilo("red-entra", () -> {
            Socket s = new Socket();
            try {
                int q = dir.indexOf(':');
                String ip = (q < 0 ? dir : dir.substring(0, q)).trim();
                int p = q < 0 ? PUERTO : Integer.parseInt(dir.substring(q + 1).trim());
                if (!ip.matches("\\d{1,3}(\\.\\d{1,3}){3}")) throw new IOException("direccion");
                s.connect(new InetSocketAddress(ip, p), 5000);
                prepara(s);
                s.setSoTimeout(6000);
                s.getOutputStream().write((SALUDO + "\n").getBytes(StandardCharsets.UTF_8));
                InputStream in = new BufferedInputStream(s.getInputStream(), 16384);
                StringBuilder l = new StringBuilder();
                int c;
                while ((c = in.read()) >= 0 && c != '\n' && l.length() < 32) l.append((char) c);
                if ("LLENA".contentEquals(l)) {
                    s.close();
                    if (vez == turno) aviso(0, "-llena");
                    return;
                }
                if (!"PASA".contentEquals(l)) throw new IOException("saludo");
                s.setSoTimeout(0);
                Enlace e = new Enlace(0, s);
                synchronized (this) {
                    if (vez != turno) {
                        s.close();
                        return;
                    }
                    enlaces.put(0, e);
                }
                aviso(0, "+");
                hilo("red-sale", e::escribe);
                e.lee(in);
            } catch (IOException | IllegalArgumentException e) {
                cierra(s);
                if (vez == turno) aviso(0, "-no se pudo entrar");
            }
        });
    }

    // ---------- Los dos ----------
    /** Manda una línea a un enlace; con -1, a todos. */
    void enviar(int id, String t) {
        byte[] b = (t + "\n").getBytes(StandardCharsets.UTF_8);
        if (id < 0) for (Enlace e : enlaces.values()) e.enviar(b);
        else {
            Enlace e = enlaces.get(id);
            if (e != null) e.enviar(b);
        }
    }

    void echar(int id) {
        Enlace e = enlaces.get(id);
        if (e != null) e.cerrar("salio");
    }

    /** Todo lo recibido desde la última vez, una línea por mensaje: «número texto». */
    String leer() {
        String t = entrada.poll();
        if (t == null) return "";
        StringBuilder o = new StringBuilder();
        do {
            enEntrada.addAndGet(-t.length());
            o.append(t).append('\n');
        } while (o.length() < (4 << 20) && (t = entrada.poll()) != null);
        return o.toString();
    }

    synchronized void cerrar() {
        turno++;
        cierra(servidor);
        servidor = null;
        cierra(oreja);
        oreja = null;
        for (Enlace e : new ArrayList<>(enlaces.values())) {
            enlaces.remove(e.id);
            e.vivo = false;
            cierra(e.s);
        }
        entrada.clear();
        enEntrada.set(0);
    }

    /** Direcciones de este teléfono en la red local, separadas por espacios. */
    String direcciones() {
        StringBuilder o = new StringBuilder();
        for (Inet4Address a : propias()) o.append(o.length() > 0 ? " " : "").append(a.getHostAddress());
        return o.toString();
    }

    private void recibe(int id, String t) {
        if (enEntrada.addAndGet(t.length()) > TOPE_COLA) {
            Enlace e = enlaces.get(id);
            if (e != null) e.cerrar("se quedo atras");
            return;
        }
        entrada.add(id + " " + t);
    }

    private void aviso(int id, String t) {
        entrada.add(id + " " + t);
    }

    private static void prepara(Socket s) throws IOException {
        s.setTcpNoDelay(true);
        s.setKeepAlive(true);
        s.setTrafficClass(0x10);
    }

    private static void manda(DatagramSocket d, byte[] b, InetAddress a, int p) {
        try {
            d.send(new DatagramPacket(b, b.length, a, p));
        } catch (IOException | RuntimeException e) {
            // esa dirección no responde: seguimos con las demás
        }
    }

    private static List<NetworkInterface> redes() {
        List<NetworkInterface> l = new ArrayList<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                String k = n.getName();
                if (n.isUp() && !n.isLoopback() && !k.startsWith("rmnet") && !k.startsWith("ccmni") && !k.startsWith("tun") && !k.startsWith("pdp") && !k.startsWith("ppp")) l.add(n);
            }
        } catch (IOException | RuntimeException e) {
            // sin permiso o sin red
        }
        return l;
    }

    private static List<Inet4Address> propias() {
        List<Inet4Address> l = new ArrayList<>();
        for (NetworkInterface n : redes())
            for (InetAddress a : Collections.list(n.getInetAddresses()))
                if (a instanceof Inet4Address && a.isSiteLocalAddress()) l.add((Inet4Address) a);
        return l;
    }

    private static List<InetAddress> difusion() {
        List<InetAddress> l = new ArrayList<>();
        try {
            l.add(InetAddress.getByAddress(new byte[]{-1, -1, -1, -1}));
        } catch (IOException e) {
            // no ocurre: la dirección siempre tiene cuatro números
        }
        for (NetworkInterface n : redes())
            for (InterfaceAddress a : n.getInterfaceAddresses())
                if (a != null && a.getBroadcast() != null) l.add(a.getBroadcast());
        return l;
    }

    private static void cierra(java.io.Closeable c) {
        if (c == null) return;
        try {
            c.close();
        } catch (IOException e) {
            // da igual: ya no se usa
        }
    }

    private static void hilo(String n, Runnable r) {
        Thread t = new Thread(r, n);
        t.setDaemon(true);
        t.start();
    }
}
