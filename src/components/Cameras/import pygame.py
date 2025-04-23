import numpy as np
import socket
import hashlib

UDP_IP = "255.255.255.255"
UDP_PORT = 53869
BUFFER_SIZE = 65535

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind((UDP_IP, UDP_PORT))

while(True):
    data, addr = sock.recvfrom(BUFFER_SIZE)
    print(len(data))
    md5 = hashlib.md5(data).hexdigest()
    print(md5)
    with open("received_image.avif", "wb") as f:
        f.write(data)
        quit()