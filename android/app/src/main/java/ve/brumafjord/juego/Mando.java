package ve.brumafjord.juego;

import android.hardware.input.InputManager;
import android.os.Vibrator;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;

import java.util.Locale;
import java.util.TreeSet;

/**
 * Lee el control conectado por Bluetooth o cable y le pasa al juego los botones y los sticks tal
 * como los reporta Android; el juego decide qué es cada uno (src/09c-mando.js).
 */
final class Mando implements InputManager.InputDeviceListener {
    private static final int SONY = 0x054c;
    private static final int[] EJES = {
            MotionEvent.AXIS_X, MotionEvent.AXIS_Y, MotionEvent.AXIS_Z, MotionEvent.AXIS_RZ,
            MotionEvent.AXIS_RX, MotionEvent.AXIS_RY, MotionEvent.AXIS_LTRIGGER, MotionEvent.AXIS_RTRIGGER,
            MotionEvent.AXIS_BRAKE, MotionEvent.AXIS_GAS, MotionEvent.AXIS_HAT_X, MotionEvent.AXIS_HAT_Y
    };

    private final TreeSet<Integer> hundidos = new TreeSet<>();
    private final TreeSet<Integer> pulsados = new TreeSet<>();
    private final float[] ejes = new float[EJES.length];
    private int id = -1;
    private String nombre = "";
    private int fabrica;
    private boolean crudo;
    private boolean gatillos;
    private boolean cambio = true;

    private static boolean es(InputDevice d) {
        if (d == null || d.isVirtual()) return false;
        int f = d.getSources();
        return (f & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
                || (f & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK;
    }

    /** El panel táctil del DualSense llega como ratón: se ignora para que no mueva nada. */
    static boolean panelTactil(MotionEvent e) {
        InputDevice d = e.getDevice();
        return d != null && d.getVendorId() == SONY
                && (e.isFromSource(InputDevice.SOURCE_MOUSE) || e.isFromSource(InputDevice.SOURCE_TOUCHPAD));
    }

    private void usa(InputDevice d) {
        if (d.getId() == id) return;
        id = d.getId();
        nombre = d.getName();
        fabrica = d.getVendorId();
        // un control sin mapa propio en Android trae los botones C y Z, que los de verdad no tienen
        boolean[] k = d.hasKeys(KeyEvent.KEYCODE_BUTTON_C, KeyEvent.KEYCODE_BUTTON_Z);
        crudo = k[0] && k[1];
        gatillos = d.getMotionRange(MotionEvent.AXIS_LTRIGGER) != null || d.getMotionRange(MotionEvent.AXIS_BRAKE) != null;
        hundidos.clear();
        cambio = true;
    }

    synchronized boolean tecla(KeyEvent e) {
        InputDevice d = e.getDevice();
        int c = e.getKeyCode();
        boolean boton = KeyEvent.isGamepadButton(c)
                || ((c >= KeyEvent.KEYCODE_DPAD_UP && c <= KeyEvent.KEYCODE_DPAD_CENTER) && es(d));
        if (!boton || !es(d)) return false;
        usa(d);
        if (e.getAction() == KeyEvent.ACTION_DOWN) {
            if (hundidos.add(c)) pulsados.add(c);
        } else if (e.getAction() == KeyEvent.ACTION_UP) {
            hundidos.remove(c);
        }
        cambio = true;
        return true;
    }

    synchronized boolean mueve(MotionEvent e) {
        InputDevice d = e.getDevice();
        if (!e.isFromSource(InputDevice.SOURCE_JOYSTICK) || e.getAction() != MotionEvent.ACTION_MOVE || !es(d)) return false;
        usa(d);
        for (int i = 0; i < EJES.length; i++) ejes[i] = e.getAxisValue(EJES[i]);
        cambio = true;
        return true;
    }

    /** Estado del control si cambió desde la última lectura; «-» si no hay ninguno conectado. */
    synchronized String lee() {
        if (!cambio) return "";
        cambio = false;
        if (id < 0 || InputDevice.getDevice(id) == null) {
            id = -1;
            for (int i : InputDevice.getDeviceIds()) {
                InputDevice d = InputDevice.getDevice(i);
                if (es(d)) {
                    usa(d);
                    cambio = false;
                    break;
                }
            }
            if (id < 0) return "-";
        }
        StringBuilder o = new StringBuilder("{\"n\":\"");
        o.append(nombre.replaceAll("[\\\\\"\\p{Cntrl}]", "")).append("\",\"v\":").append(fabrica)
                .append(",\"c\":").append(crudo ? 1 : 0).append(",\"g\":").append(gatillos ? 1 : 0)
                .append(",\"h\":").append(hundidos).append(",\"p\":").append(pulsados).append(",\"a\":[");
        for (int i = 0; i < ejes.length; i++) o.append(i > 0 ? "," : "").append(String.format(Locale.US, "%.3f", ejes[i]));
        pulsados.clear();
        return o.append("]}").toString();
    }

    @SuppressWarnings("deprecation")
    synchronized Vibrator vibrador() {
        InputDevice d = id < 0 ? null : InputDevice.getDevice(id);
        return d == null ? null : d.getVibrator();
    }

    @Override
    public synchronized void onInputDeviceAdded(int n) {
        cambio = true;
    }

    @Override
    public synchronized void onInputDeviceRemoved(int n) {
        if (n == id) {
            hundidos.clear();
            java.util.Arrays.fill(ejes, 0);
        }
        cambio = true;
    }

    @Override
    public synchronized void onInputDeviceChanged(int n) {
        cambio = true;
    }
}
