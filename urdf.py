from pydrake.geometry import StartMeshcat
from pydrake.multibody.parsing import Parser
from pydrake.multibody.plant import AddMultibodyPlantSceneGraph
from pydrake.systems.framework import DiagramBuilder
from pydrake.visualization import AddDefaultVisualization
from pydrake.multibody.tree import JointIndex
import numpy as np
import time
from matplotlib import pyplot as plt
from matplotlib.widgets import Slider
#New
import rclpy
from sensor_msgs.msg import JointState

rclpy.init()
node = rclpy.create_node('drake_visualizer')

#new^
meshcat = StartMeshcat()
print(f"If not, open this URL: {meshcat.web_url()}\n")
builder = DiagramBuilder()
plant, scene_graph = AddMultibodyPlantSceneGraph(builder, time_step=0.001)
parser = Parser(plant)
urdf_path = "/home/urc/ros2-rover-gui/public/models/manipulator/urdf/manipulator_2025_detailed.urdf"
parser.AddModels(urdf_path)
plant.Finalize()
AddDefaultVisualization(builder=builder, meshcat=meshcat)
diagram = builder.Build()
context = diagram.CreateDefaultContext()
plant_context = plant.GetMyContextFromRoot(context)
num_positions = plant.num_positions()
print(f"Robot has {num_positions} positions\n")
lower_limits = []
upper_limits = []
joint_info = []

for i in range(plant.num_joints()):
    joint_idx = JointIndex(i)
    joint = plant.get_joint(joint_idx)
    
    print(f"Joint {i}: {joint.name()} ({joint.type_name()})")

    for pos_idx in range(joint.num_positions()):
        lower = joint.position_lower_limits()[pos_idx]
        upper = joint.position_upper_limits()[pos_idx]
        lower_limits.append(lower)
        upper_limits.append(upper)
        joint_info.append((joint.name(), pos_idx))
        print(f"  Position {pos_idx}: [{lower:.3f}, {upper:.3f}]")

lower_limits = np.array(lower_limits)
upper_limits = np.array(upper_limits)

initial_q = np.zeros(num_positions)
plant.SetPositions(plant_context, initial_q)
diagram.ForcedPublish(context)
print("\nWaiting for MeshCat to load...")
time.sleep(3)

# --- MAPPING --- all new till big comment below
JOINT_MAP = {
    'linear_rail': 'joint_arm_base',
    'shoulder': 'joint_lower_arm',
    'elbow': 'joint_upper_arm',
    'wrist_pitch': 'joint_pitch_control',
    'wrist_roll': 'joint_claw_rotator',
    'claw': 'joint_mobile_claw'
}

def ros_callback(msg):
    current_positions = plant.GetPositions(plant_context)
    
    for i, name in enumerate(msg.name):
        if name in JOINT_MAP:
            urdf_name = JOINT_MAP[name]
            val = msg.position[i]
            
            # Convert Degrees to Radians (except for the rail)
            if name != 'linear_rail':
                val = val * (np.pi / 180.0)
                
            try:
                joint = plant.GetJointByName(urdf_name)
                idx = joint.position_start()
                current_positions[idx] = val
            except:
                pass
                
    plant.SetPositions(plant_context, current_positions)
    diagram.ForcedPublish(context)

node.create_subscription(JointState, '/manipulator/joint_pos', ros_callback, 10)

print("Running! Press Ctrl+C to stop.")

try:
    while rclpy.ok():
        rclpy.spin_once(node, timeout_sec=0.01)
        time.sleep(0.01)
except KeyboardInterrupt:
    pass
finally:
    node.destroy_node()
    rclpy.shutdown()

''' Johns Original code in case something is wrong can be removed once tested more
variable_positions = [
    (idx, joint_name, pos_idx, float(lower_limits[idx]), float(upper_limits[idx]))
    for idx, (joint_name, pos_idx) in enumerate(joint_info)
    if np.isfinite(lower_limits[idx]) and np.isfinite(upper_limits[idx]) and not np.isclose(lower_limits[idx], upper_limits[idx])
]

if not variable_positions:
    print("No adjustable joints with valid limits found; exiting.")
else:
    fig, axes = plt.subplots(len(variable_positions), 1, figsize=(6, max(2.5, len(variable_positions) * 0.7)))
    if len(variable_positions) == 1:
        axes = [axes]
    plt.subplots_adjust(left=0.35, right=0.95, hspace=0.6)

    slider_controls = []
    for ax, (idx, joint_name, pos_idx, lower, upper) in zip(axes, variable_positions):
        norm_init = float(np.clip((initial_q[idx] - lower) / (upper - lower), 0.0, 1.0))
        slider = Slider(ax, f"{joint_name}[{pos_idx}]", 0.0, 1.0, valinit=norm_init)
        slider_controls.append((idx, lower, upper, slider))

    q = plant.GetPositions(plant_context).copy()

    def apply_slider_positions(_):
        for idx, lower, upper, slider in slider_controls:
            q[idx] = lower + slider.val * (upper - lower)
        plant.SetPositions(plant_context, q)
        diagram.ForcedPublish(context)

    for _, _, _, slider in slider_controls:
        slider.on_changed(apply_slider_positions)

    apply_slider_positions(None)
    plt.show()

print("Exiting...")
'''
