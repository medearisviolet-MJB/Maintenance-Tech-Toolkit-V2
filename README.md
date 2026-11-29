# Maintenance Tech Toolkit V2 — HMI Shell + Robotics

This is the **standalone V2 training prototype**. It is separate from V1.

## Open
- Open `index.html` in Chrome or VS Code Live Server. No build step required.
- Choose **PLC Systems → Sequential Logic Simulator** to use the illustrative conveyor training station.
- The START / STOP / RESET operator panel appears **only inside that simulator** and scrolls naturally with its content. It is never fixed to the screen.
- Choose **Robotics** for the stylized robot-arm trainer and PLC ↔ Robot handshake.

## Structure
- `index.html`: HMI shell and navigation
- `css/style.css`: main industrial HMI look
- `css/robotics.css`: robotics presentation
- `js/app.js`: navigation and PLC demo
- `js/robotics.js`: robotics training demo

## Scope
This prototype contains functional training demonstrations and UI navigation. It **does not** yet contain your V1 electrical calculators, PLC timer library, VFD tools, NEC index, or servo tools. Those are future migrations. All displays are simulated, and no live industrial equipment is connected.

To publish, copy the contents of this folder to the **root** of your new V2 GitHub repository (don't nest another V2 folder), commit, and enable GitHub Pages if desired.
