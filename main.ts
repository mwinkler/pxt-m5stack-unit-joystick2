/**
 * M5Stack Joystick2 Unit
 * SPDX-License-Identifier: MIT
 */

//% color=#0079B9 icon="\uf135" name="M5 Joystick2"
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

    //% shim=KIND_GET
    //% kindNamespace=Kind
    export enum ADCMode {
        //% block="8-bit"
        ADC_8BIT = 0,
        //% block="16-bit"
        ADC_16BIT = 1
    }

    let joystick2Addr = JOYSTICK2_ADDR;
    
    /**
     * Get joystick X-axis ADC value
     * @param mode ADC resolution mode: 8-bit or 16-bit
     * @return X-axis ADC value
     */
    //% blockId="m5joystick2_get_x"
    //% block="M5 Joystick2 get X value (mode %mode)"
    //% group="Reading"
    //% mode.shim=KIND_GET
    //% weight=90
    export function getJoyX(mode: ADCMode = ADCMode.ADC_16BIT): number {
        let reg = mode === ADCMode.ADC_16BIT ? JOYSTICK2_ADC_VALUE_12BITS_REG : JOYSTICK2_ADC_VALUE_8BITS_REG;
        let len = mode === ADCMode.ADC_16BIT ? 2 : 1;
        
        pins.i2cWriteNumber(joystick2Addr, reg, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, len, false);
        
        if (mode === ADCMode.ADC_16BIT) {
            return data[0] | (data[1] << 8);
        } else {
            return data[0];
        }
    }

    /**
     * Get joystick Y-axis ADC value
     * @param mode ADC resolution mode: 8-bit or 16-bit
     * @return Y-axis ADC value
     */
    //% blockId="m5joystick2_get_y"
    //% block="M5 Joystick2 get Y value (mode %mode)"
    //% group="Reading"
    //% mode.shim=KIND_GET
    //% weight=89
    export function getJoyY(mode: ADCMode = ADCMode.ADC_16BIT): number {
        let reg = mode === ADCMode.ADC_16BIT ? (JOYSTICK2_ADC_VALUE_12BITS_REG + 2) : (JOYSTICK2_ADC_VALUE_8BITS_REG + 1);
        let len = mode === ADCMode.ADC_16BIT ? 2 : 1;
        
        pins.i2cWriteNumber(joystick2Addr, reg, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, len, false);
        
        if (mode === ADCMode.ADC_16BIT) {
            return data[0] | (data[1] << 8);
        } else {
            return data[0];
        }
    }

    /**
     * Get joystick X and Y ADC values at once
     * @param mode ADC resolution mode: 8-bit or 16-bit
     * @return Array [X, Y] values
     */
    //% blockId="m5joystick2_get_xy"
    //% block="M5 Joystick2 get X Y values (mode %mode)"
    //% group="Reading"
    //% mode.shim=KIND_GET
    //% weight=88
    export function getJoyXY(mode: ADCMode = ADCMode.ADC_16BIT): number[] {
        let reg = mode === ADCMode.ADC_16BIT ? JOYSTICK2_ADC_VALUE_12BITS_REG : JOYSTICK2_ADC_VALUE_8BITS_REG;
        let len = mode === ADCMode.ADC_16BIT ? 4 : 2;
        
        pins.i2cWriteNumber(joystick2Addr, reg, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, len, false);
        
        let x: number, y: number;
        if (mode === ADCMode.ADC_16BIT) {
            x = data[0] | (data[1] << 8);
            y = data[2] | (data[3] << 8);
        } else {
            x = data[0];
            y = data[1];
        }
        
        return [x, y];
    }

    /**
     * Get button state
     * @return 0 if pressed, 1 if not pressed
     */
    //% blockId="m5joystick2_get_button"
    //% block="M5 Joystick2 get button"
    //% group="Reading"
    //% weight=85
    export function getButton(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_BUTTON_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 1, false);
        return data[0];
    }

    /**
     * Get joystick X-axis 12-bit offset value
     * @return X-axis 12-bit offset value (signed)
     */
    //% blockId="m5joystick2_get_x_12bit_offset"
    //% block="M5 Joystick2 get X 12-bit offset"
    //% group="Reading"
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
    //% block="M5 Joystick2 get Y 12-bit offset"
    //% group="Reading"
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
    //% block="M5 Joystick2 get X Y 12-bit offset"
    //% group="Reading"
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
     * @return X-axis 8-bit offset value (signed)
     */
    //% blockId="m5joystick2_get_x_8bit_offset"
    //% block="M5 Joystick2 get X 8-bit offset"
    //% group="Reading"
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
     * @return Y-axis 8-bit offset value (signed)
     */
    //% blockId="m5joystick2_get_y_8bit_offset"
    //% block="M5 Joystick2 get Y 8-bit offset"
    //% group="Reading"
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
     * @return Array [X, Y] offset values (signed)
     */
    //% blockId="m5joystick2_get_xy_8bit_offset"
    //% block="M5 Joystick2 get X Y 8-bit offset"
    //% group="Reading"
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
    //% block="M5 Joystick2 set RGB color %color"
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
     * Get RGB LED color
     * @return RGB color value (0xRRGGBB)
     */
    //% blockId="m5joystick2_get_rgb"
    //% block="M5 Joystick2 get RGB color"
    //% group="RGB LED"
    //% weight=69
    export function getRGBColor(): number {
        pins.i2cWriteNumber(joystick2Addr, JOYSTICK2_RGB_REG, NumberFormat.UInt8LE);
        let data = pins.i2cReadBuffer(joystick2Addr, 4, false);
        return data[0] | (data[1] << 8) | (data[2] << 16) | (data[3] << 24);
    }

    /**
     * Get calibration values for joystick
     * @return Object with calibration values: {xNegMin, xNegMax, xPosMin, xPosMax, yNegMin, yNegMax, yPosMin, yPosMax}
     */
    //% blockId="m5joystick2_get_cal"
    //% block="M5 Joystick2 get calibration"
    //% group="Calibration"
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
    //% block="M5 Joystick2 set calibration xNegMin %xNegMin xNegMax %xNegMax xPosMin %xPosMin xPosMax %xPosMax yNegMin %yNegMin yNegMax %yNegMax yPosMin %yPosMin yPosMax %yPosMax"
    //% group="Calibration"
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
