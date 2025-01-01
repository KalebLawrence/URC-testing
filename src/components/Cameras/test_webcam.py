import cv2
import socket

# Configuration
CAMERA_INDEX = 0  # Use 0 for the default camera; change if needed
UDP_IP = "127.0.0.1"  # Replace with the server's IP address
UDP_PORT = 5000  # Replace with the server's port
FRAME_WIDTH = 640  # Desired frame width
FRAME_HEIGHT = 480  # Desired frame height
JPEG_QUALITY = 50  # JPEG quality (0-100)

def main():
    # Initialize the UDP socket
    udp_socket = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

    # Open the camera
    cap = cv2.VideoCapture(CAMERA_INDEX)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, FRAME_WIDTH)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, FRAME_HEIGHT)

    if not cap.isOpened():
        print("Error: Unable to access the camera.")
        return

    print(f"Streaming to {UDP_IP}:{UDP_PORT}. Press 'q' to quit.")

    while True:
        # Read a frame from the camera
        ret, frame = cap.read()
        if not ret:
            print("Error: Unable to capture frame.")
            break

        # Show the frame locally
        # cv2.imshow('Webcam Viewer', frame)

        # Encode the frame as JPEG
        encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), JPEG_QUALITY]
        result, encoded_frame = cv2.imencode(".jpg", frame, encode_param)

        if not result:
            print("Error: Unable to encode frame.")
            continue

        # Convert encoded frame to bytes and send it via UDP
        try:
            udp_socket.sendto(encoded_frame.tobytes(), (UDP_IP, UDP_PORT))
        except Exception as e:
            print(f"Error: {e}")
            break

        # Exit the loop if 'q' is pressed
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    # Release resources
    cap.release()
    udp_socket.close()
    cv2.destroyAllWindows()
    print("Streaming stopped.")

if __name__ == "__main__":
    main()
