from rclpy.node import Node
from std_msgs.msg import Float32
from geometry_msgs.msg import Vector3
from nav_msgs.msg import Odometry
import rclpy
import random

class TestNode(Node):
    def __init__(self):
        super().__init__('bell_curve_publisher')

        self.declare_parameter('publish_rate', 10.0)  # Hz
        self.rate = self.get_parameter('publish_rate').get_parameter_value().double_value

        self.pub_topic1 = self.create_publisher(Float32, '/topic1', 10)
        self.pub_topic2 = self.create_publisher(Vector3, '/topic2', 10)
        self.pub_topic3 = self.create_publisher(Odometry, '/topic3', 10)

        self.start_time = self.get_clock().now()
        self.create_timer(0.05, self.pub_top1)
        self.create_timer(0.10, self.pub_top2)
        self.create_timer(0.20, self.pub_top3)

    def pub_top1(self):
        value = random.gauss(150, 20)
        self.pub_topic1.publish(Float32(data=value))

    def pub_top2(self):
        value = random.gauss(200, 20)
        self.pub_topic2.publish(Vector3(x=value))

    def pub_top3(self):
        value = random.gauss(20, 20)
        odom = Odometry()
        odom.pose.pose.orientation.x = value
        self.pub_topic3.publish(odom)

def main(args=None):
    rclpy.init(args=args)
    node = TestNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Shutting down node.')
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
