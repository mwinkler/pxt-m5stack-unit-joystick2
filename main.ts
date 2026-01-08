/**
 * M5Stack Joystick2 Unit
 * SPDX-License-Identifier: MIT
 */

//% color=#0079B9 icon="\uf11b" block="M5 Joystick2"
namespace m5joystick2 {
    const JOYSTICK2_ADDR = 0x63;
    const JOYSTICK2_ADC_VALUE_12BITS_REG = 0x00;
    const JOYSTICK2_ADC_VALUE_8BITS_REG = 0x10;
    const JOYSTICK2_BUTTON_REG = 0x20;
    const JOYSTICK2_RGB_REG = 0x30;
    const JOYSTICK2_ADC_VALUE_CAL_REG = 0x40;
    const JOYSTICK2_OFFSET_ADC_VALUE_12BITS_REG = 0x50;
    const JOYSTICK2_OFFSET_ADC_VALUE_8BITS_REG = 0x60;
    const JOYSTICK2_FIRMWARE_VERSION_REG = 0xfe;
    const JOYSTICK2_BOOTLOADER_VERSION_REG = 0xfc;
    const JOYSTICK2_I2C_ADDRESS_REG = 0xff;

    let joystick2Addr = JOYSTICK2_ADDR;
    let buttonHandlers: ((pressed: boolean) => void)[] = [];
    let offsetHandlers: ((offsetX: number, offsetY: number) => void)[] = [];
    let lastButtonState = false;
    let lastOffsets: number[] = [0, 0];
    let monitoringActive = false;

    function startMonitoring(): void {
        if (monitoringActive) return;
        monitoringActive = true;

        control.inBackground(function () {
            lastButtonState = isButtonPressed();
            lastOffsets = getJoyXY8bitOffset();
            while (true) {
                const pressed = isButtonPressed();
                if (pressed !== lastButtonState) {
                    for (let handler of buttonHandlers) handler(pressed);
                }
                lastButtonState = pressed;

                const current = getJoyXY8bitOffset();
                if (current[0] !== lastOffsets[0] || current[1] !== lastOffsets[1]) {
                    for (let handler of offsetHandlers) handler(current[0], current[1]);
                    lastOffsets = current;
                }

                basic.pause(50);
            }
        });
    }
    
    /**
     * Get joystick X-axis ADC value (8-bit)
     * @return X-axis ADC value (0..255)
     */
    //% blockId="m5joystick2_get_x"
    //% block="Joystick2 get X value"
    //% group="Joystick"
    //% weight=90
    export function getJoyX(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_ADC_VALUE_8BITS_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 1, false);
        return data[0];
    }

    /**
     * Get joystick Y-axis ADC value (8-bit)
     * @return Y-axis ADC value (0..255)
     */
    //% blockId="m5joystick2_get_y"
    //% block="Joystick2 get Y value"
    //% group="Joystick"
    //% weight=89
    export function getJoyY(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_ADC_VALUE_8BITS_REG + 1, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 1, false);
        return data[0];
    }

    /**
     * Get joystick X and Y ADC values at once (8-bit)
     * @return Array [X, Y] values (each 0..255)
     */
    //% blockId="m5joystick2_get_xy"
    //% block="Joystick2 get X Y values"
    //% group="Joystick"
    //% advanced=true
    //% weight=88
    export function getJoyXY(): number[] {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_ADC_VALUE_8BITS_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 2, false);
        return [data[0], data[1]];
    }

    /**
     * Check if joystick button is pressed
     * @return true when pressed, false otherwise
     */
    //% blockId="m5joystick2_is_button_pressed"
    //% block="Joystick2 button pressed"
    //% group="Joystick"
    //% weight=85
    export function isButtonPressed(): boolean {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_BUTTON_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 1, false);
        return data[0] === 0;
    }

    /**
     * Run code when the joystick button changes state
     * @param handler code to run on button change with pressed flag
     */
    //% blockId="m5joystick2_on_button_event"
    //% block="on joystick2 button event"
    //% draggableParameters=reporter
    //% group="Joystick"
    //% weight=84
    export function onButtonEvent(handler: (pressed: boolean) => void): void {
        buttonHandlers.push(handler);
        if (!monitoringActive) {
            startMonitoring();
        }
    }

    /**
     * Run code when joystick X or Y changes (8-bit values)
     * @param handler code to run with current offsets
     */
    //% blockId="m5joystick2_on_offset_changed"
    //% block="on joystick2 offset changed"
    //% draggableParameters=reporter
    //% group="Joystick"
    //% weight=83
    export function onOffsetChanged(handler: (offsetX: number, offsetY: number) => void): void {
        offsetHandlers.push(handler);
        if (!monitoringActive) {
            startMonitoring();
        }
    }

    /**
     * Get joystick X-axis 12-bit offset value
     * @return X-axis 12-bit offset value (signed)
     */
    //% blockId="m5joystick2_get_x_12bit_offset"
    //% block="Joystick2 get X 12-bit offset"
    //% group="Joystick"
    //% advanced=true
    //% weight=80
    export function getJoyX12bitOffset(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_OFFSET_ADC_VALUE_12BITS_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 2, false);
        let value = data[0] | (data[1] << 8);
        
        // Convert to signed 16-bit
        if (value & 0x8000) {
            value = -(65536 - value);
        }
        
        return value;
    }

    /**
     * Get joystick Y-axis 12-bit offset value
     * @return Y-axis 12-bit offset value (signed)
     */
    //% blockId="m5joystick2_get_y_12bit_offset"
    //% block="Joystick2 get Y 12-bit offset"
    //% group="Joystick"
    //% advanced=true
    //% weight=79
    export function getJoyY12bitOffset(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_OFFSET_ADC_VALUE_12BITS_REG + 2, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 2, false);
        let value = data[0] | (data[1] << 8);
        
        // Convert to signed 16-bit
        if (value & 0x8000) {
            value = -(65536 - value);
        }
        
        return value;
    }

    /**
     * Get joystick X and Y 12-bit offset values at once
     * @return Array [X, Y] offset values (signed)
     */
    //% blockId="m5joystick2_get_xy_12bit_offset"
    //% block="Joystick2 get X Y 12-bit offset"
    //% group="Joystick"
    //% advanced=true
    //% weight=78
    export function getJoyXY12bitOffset(): number[] {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_OFFSET_ADC_VALUE_12BITS_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 4, false);
        
        let x = data[0] | (data[1] << 8);
        let y = data[2] | (data[3] << 8);
        
        // Convert to signed 16-bit
        if (x & 0x8000) {
            x = -(65536 - x);
        }
        if (y & 0x8000) {
            y = -(65536 - y);
        }
        
        return [x, y];
    }

    /**
     * Get joystick X-axis 8-bit offset value
     * @return X-axis 8-bit offset value (signed, range -127..127)
     */
    //% blockId="m5joystick2_get_x_8bit_offset"
    //% block="Joystick2 get X offset"
    //% group="Joystick"
    //% weight=76
    export function getJoyX8bitOffset(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_OFFSET_ADC_VALUE_8BITS_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 1, false);
        let value = data[0];
        
        // Convert to signed 8-bit
        if (value & 0x80) {
            value = -(256 - value);
        }
        
        return value;
    }

    /**
     * Get joystick Y-axis 8-bit offset value
     * @return Y-axis 8-bit offset value (signed, range -127..127)
     */
    //% blockId="m5joystick2_get_y_8bit_offset"
    //% block="Joystick2 get Y offset"
    //% group="Joystick"
    //% weight=75
    export function getJoyY8bitOffset(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_OFFSET_ADC_VALUE_8BITS_REG + 1, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 1, false);
        let value = data[0];
        
        // Convert to signed 8-bit
        if (value & 0x80) {
            value = -(256 - value);
        }
        
        return value;
    }

    /**
     * Get joystick X and Y 8-bit offset values at once
     * @return Array [X, Y] offset values (signed, range -127..127)
     */
    //% blockId="m5joystick2_get_xy_8bit_offset"
    //% block="Joystick2 get X Y offset"
    //% group="Joystick"
    //% advanced=true
    //% weight=74
    export function getJoyXY8bitOffset(): number[] {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_OFFSET_ADC_VALUE_8BITS_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 2, false);
        
        let x = data[0];
        let y = data[1];
        
        // Convert to signed 8-bit
        if (x & 0x80) {
            x = -(256 - x);
        }
        if (y & 0x80) {
            y = -(256 - y);
        }
        
        return [x, y];
    }

    /**
     * Set RGB LED color
     * @param color RGB color value (0xRRGGBB)
     */
    //% blockId="m5joystick2_set_rgb"
    //% block="Joystick2 set RGB color %color"
    //% group="RGB LED"
    //% color.shadow="colorNumberPicker"
    //% weight=70
    export function setRGBColor(color: number): void {
        let buffer = Buffer.create(5);
        buffer[0] = JOYSTICK2_RGB_REG;
        buffer.setNumber(NumberFormat.UInt32LE, 1, color);
        pins.i2cWriteBuffer(joystick2Addr, buffer);
    }

    /**
     * Get calibration values for joystick
     * @return Object with calibration values: {xNegMin, xNegMax, xPosMin, xPosMax, yNegMin, yNegMax, yPosMin, yPosMax}
     */
    //% blockId="m5joystick2_get_cal"
    //% block="Joystick2 get calibration"
    //% group="Calibration"
    //% advanced=true
    //% weight=60
    export function getCalibration(): any {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_ADC_VALUE_CAL_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 16, false);
        
        return {
            xNegMin: data[0] | (data[1] << 8),
            xNegMax: data[2] | (data[3] << 8),
            xPosMin: data[4] | (data[5] << 8),
            xPosMax: data[6] | (data[7] << 8),
            yNegMin: data[8] | (data[9] << 8),
            yNegMax: data[10] | (data[11] << 8),
            yPosMin: data[12] | (data[13] << 8),
            yPosMax: data[14] | (data[15] << 8)
        };
    }

    /**
     * Set calibration values for joystick
     * @param xNegMin X-axis negative minimum value
     * @param xNegMax X-axis negative maximum value
     * @param xPosMin X-axis positive minimum value
     * @param xPosMax X-axis positive maximum value
     * @param yNegMin Y-axis negative minimum value
     * @param yNegMax Y-axis negative maximum value
     * @param yPosMin Y-axis positive minimum value
     * @param yPosMax Y-axis positive maximum value
     */
    //% blockId="m5joystick2_set_cal"
    //% block="Joystick2 set calibration xNegMin %xNegMin xNegMax %xNegMax xPosMin %xPosMin xPosMax %xPosMax yNegMin %yNegMin yNegMax %yNegMax yPosMin %yPosMin yPosMax %yPosMax"
    //% group="Calibration"
    //% advanced=true
    //% weight=50
    export function setCalibration(xNegMin: number, xNegMax: number, xPosMin: number, xPosMax: number,
                                   yNegMin: number, yNegMax: number, yPosMin: number, yPosMax: number): void {
        let buffer = Buffer.create(17);
        buffer[0] = JOYSTICK2_ADC_VALUE_CAL_REG;
        buffer.setNumber(NumberFormat.UInt16LE, 1, xNegMin);
        buffer.setNumber(NumberFormat.UInt16LE, 3, xNegMax);
        buffer.setNumber(NumberFormat.UInt16LE, 5, xPosMin);
        buffer.setNumber(NumberFormat.UInt16LE, 7, xPosMax);
        buffer.setNumber(NumberFormat.UInt16LE, 9, yNegMin);
        buffer.setNumber(NumberFormat.UInt16LE, 11, yNegMax);
        buffer.setNumber(NumberFormat.UInt16LE, 13, yPosMin);
        buffer.setNumber(NumberFormat.UInt16LE, 15, yPosMax);
        
        pins.i2cWriteBuffer(joystick2Addr, buffer);
    }
}
