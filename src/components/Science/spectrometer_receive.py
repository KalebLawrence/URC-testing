import rclpy
from rclpy.node import Node
import matplotlib.pyplot as plt
import os

from robot_interfaces.msg import SpectrometerData

class MinimalSubscriber(Node):
    
    def __init__(self):
        super().__init__("MinimalSubscriber")
        self.subscription = self.create_subscription(
            SpectrometerData,
            '/spectrometer/result',
            self.subscriber_callback,
            10
        )
        
    def subscriber_callback(self, msg):
        if(not msg.is_successful):
            return

        # Graphing the spectrometer results
        plt.plot(msg.wavelengths, msg.intensities)
        plt.title("Spectrometer Data")
        plt.xlabel("Wavelength (nm)")
        plt.ylabel("Intensity (a.u.)")
        plt.xlim([msg.wavelengths[0], msg.wavelengths[-1]])
        plt.ylim([0, max(msg.intensities) * 1.1])
        plt.grid()
        
        # Saving plot to Desktop for easy access
        plt.savefig(os.path.join(os.path.expanduser("~"), "Desktop", "spectrometer_data.png"))
        
        # Saving image to react for GUI access
        plt.savefig("../../../public/spectrometer_data.png")
        print("Saved both")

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