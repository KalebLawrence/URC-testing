import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
import math
import time

class FakeController(Node):
    def __init__(self):
        super().__init__('fake_controller')
        # Matches your Visualizer and React GUI topic
        self.publisher_ = self.create_publisher(JointState, '/manipulator/joint_pos', 10)
        self.timer = self.create_timer(0.1, self.timer_callback) # 10Hz
        self.start_time = time.time()
        print("Fake Controller Started! Waving robot...")

    def timer_callback(self):
        msg = JointState()
        msg.header.stamp = self.get_clock().now().to_msg()
        
        # CRITICAL: These names match the keys in the JOINT_MAP in your urdf_py.py
        msg.name = ['linear_rail', 'shoulder', 'elbow', 'wrist_pitch', 'wrist_roll', 'claw']
        
        # Create a sine wave for motion
        t = time.time() - self.start_time
        
        # Calculate fake positions (Oscillating)
        # Remember: Your visualizer expects DEGREES (because it converts them), except rail (Meters)
        rail_pos = 0.1 + 0.05 * math.sin(t)        # Moves between 0.05m and 0.15m
        shoulder_pos = 30.0 * math.sin(t)          # +/- 30 degrees
        elbow_pos = 45.0 + 30.0 * math.sin(t * 0.8) # Oscillates around 45 degrees
        wrist_p = 20.0 * math.sin(t * 1.2)
        wrist_r = 90.0 * math.sin(t * 0.5)
        claw_pos = 0.0
        
        msg.position = [rail_pos, shoulder_pos, elbow_pos, wrist_p, wrist_r, claw_pos]
        
        self.publisher_.publish(msg)

def main():
    rclpy.init()
    node = FakeController()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()