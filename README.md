# ros2-rover-gui

## To Do

### Layouts
  - [ ] Tabs
  - [ ] Drag and drop windows with saveable configurations

### Features
- [ ] Data & All Tabs
  - [x] current and voltage for all motors
  - [ ] communication state - delay, signal strength
  - [x] graph any numbered topic
  - [ ] map view
    - [ ] place and save gps location
    - [ ] see current gps location
    - [ ] show camera FOV overlayed and translucent on map
- [x] Cameras
  - [x] save images
  - [x] swap camera
  - [ ] set resolution
- [ ] Autonomy
  - [ ] add points w/ meta data, autogenerate generate long path, as google-mapish as possible
  - [ ] success state
- [ ] Manipulator
  - [ ] visualize manipulator using urdf and react three fiber
  - [ ] autonomy mode - click, plan, show, execute
- [ ] Science
  - [ ] Graph and save spectrometry data
  - [ ] Drill controls
  - [ ] Scoop controls
- [ ] Misc
  - [ ] swap uart/can link
  - [ ] individual device restart

## Startup:

```bash
ros2 launch rosbridge_server rosbridge_websocket_launch.xml 
```

```bash
./start_gui.bash
```

## Current State:
![image](current.png)

## Notes:
- Need to source custom message types in the terminal where the rosbridge is started
- There is a spare /rail instead of /linear_rail somewhere in manipulator launch file

