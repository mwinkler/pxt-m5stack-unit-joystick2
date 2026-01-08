m5joystick2.onButtonEvent(function (pressed) {
    serial.writeLine("p: " + pressed)
})
m5joystick2.onOffsetChanged(function (offsetX, offsetY) {
    serial.writeLine("x: " + offsetX + " y: " + offsetY)
})
