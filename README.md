# M5Stack Joystick2 Unit PXT MakeCode Extension

MakeCode / PXT blocks for the M5Stack Joystick2 Unit (I2C address 0x63). Pure TypeScript, no C++ wrapper.

## Blocks
- **Joystick**: read X, read Y (0..255), read X/Y together (advanced), button pressed, on button event (provides `pressed`), on offset changed (provides `offsetX`, `offsetY`), 8-bit and 12-bit offsets (advanced)
- **RGB LED**: set RGB color
- **Calibration**: get calibration, set calibration (advanced)

## Usage
1. Import the extension in MakeCode (Import → GitHub) with this repo URL.
2. Use Joystick blocks to read values or handle events:
	- `button pressed` returns true when pressed
	- `on joystick2 button event` supplies `pressed` (true on press, false on release)
	- `on joystick2 offset changed` supplies `offsetX`, `offsetY` (0..255)
3. Use offset and calibration blocks under **Advanced** as needed.

## Notes
- I2C address: `0x63`
- XY read range: `0..255`
- 8-bit offsets: signed `-127..127`
- Background polling interval: 50 ms

## License
MIT

