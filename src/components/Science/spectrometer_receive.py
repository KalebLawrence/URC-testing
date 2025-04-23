import rclpy
from rclpy.node import Node

from robot_interfaces.msg import SpectrometerData

class MinimalSubscriber(Node):
    
    def __init__(self):
        super().init()
        self.subscription = self.create_subscription(
            SpectrometerData,
            '/spectrometer/result',
            self.subscriber_callback,
            10
        )
        
    def subscriber_callback(self, msg):
        self.get_logger.info(msg.data)


def main(args=None):
    rclpy.init(args=args)

    minimal_subscriber = MinimalSubscriber()

    rclpy.spin(minimal_subscriber)

    # Destroy the node explicitly
    # (optional - otherwise it will be done automatically
    # when the garbage collector destroys the node object)
    minimal_subscriber.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()