import math
import subprocess
import os
import time

maxZoom = 19
minZoom = 0

last_time = 0

topLeft = (38.50468662134652, -111.49436671960635)
bottomRight = (38.2285122502217, -110.55931854036206)

vectorDownloadLocation = "./tiles/v3"
rasterDownloadLocation = "./tiles/satellite-v2"

def degreesToRadians(degrees):
    return degrees * (math.pi / 180)

def sec(x):
    return 1 / math.cos(x)

count = 0

# Calculate the total number of tiles to download
for zoom in range(minZoom, maxZoom + 1):
    n = 2 ** zoom
    topLeftX = math.floor(n * ((topLeft[1] + 180) / 360))
    topLeftY = math.floor(n * (1 - (math.log(math.tan(degreesToRadians(topLeft[0])) + sec(degreesToRadians(topLeft[0]))) / math.pi)) / 2)
    bottomRightX = math.floor(n * ((bottomRight[1] + 180) / 360))
    bottomRightY = math.floor(n * (1 - (math.log(math.tan(degreesToRadians(bottomRight[0])) + sec(degreesToRadians(bottomRight[0]))) / math.pi)) / 2)
    
    count += (abs(topLeftX - bottomRightX) + 1) * (abs(topLeftY - bottomRightY) + 1)
    
print(f"Total number of tiles to download: {count}")

count = 0
done = 0
# Download the tiles
    
for zoom in range(minZoom, maxZoom + 1):
    n = 2 ** zoom
    topLeftX = math.floor(n * ((topLeft[1] + 180) / 360))
    topLeftY = math.floor(n * (1 - (math.log(math.tan(degreesToRadians(topLeft[0])) + sec(degreesToRadians(topLeft[0]))) / math.pi)) / 2)
    bottomRightX = math.floor(n * ((bottomRight[1] + 180) / 360))
    bottomRightY = math.floor(n * (1 - (math.log(math.tan(degreesToRadians(bottomRight[0])) + sec(degreesToRadians(bottomRight[0]))) / math.pi)) / 2)
    
    # print((zoom, topLeftX, topLeftY))
    # print((zoom, bottomRightX, bottomRightY))
    count = (abs(topLeftX - bottomRightX) + 1) * (abs(topLeftY - bottomRightY) + 1)
    done = 0
    for y in range(topLeftY, bottomRightY + 1):
        for x in range(topLeftX, bottomRightX + 1):
            tile = f"{zoom}/{x}/{y}"
            os.system(f"mkdir -p {rasterDownloadLocation}/{zoom}/{x}")
            # Uncomment the following lines to download tiles
            # vectorUrl = f"https://api.maptiler.com/tiles/v3/{zoom}/{x}/{y}.pbf?key=6iodqdahM5ZxV3S69uUq"
            rasterUrl = f"https://api.maptiler.com/tiles/satellite-v2/{zoom}/{x}/{y}.jpg?key=6iodqdahM5ZxV3S69uUq"
            # os.system(f"curl -o {vectorDownloadLocation}/{tile}.pbf {vectorUrl}")
            # subprocess.Popen(f"curl -o {rasterDownloadLocation}/{tile}.jpg {rasterUrl} > /dev/null", shell=True)
            
            # If we don't have the tile, download it
            if not os.path.exists("{rasterDownloadLocation}/{tile}.jpg"):
                os.system(f"curl -s -o {rasterDownloadLocation}/{tile}.jpg {rasterUrl} > /dev/null")
                
            # Check the file contents to see if it starts with "To"
            with open(f"{rasterDownloadLocation}/{tile}.jpg", "rb") as f:
                file_contents = f.read(2)
                if file_contents.startswith(b"To"):
                    print(f"File {rasterDownloadLocation}/{tile}.jpg is empty, deleting")
                    os.remove(f"{rasterDownloadLocation}/{tile}.jpg")
                    print("We reached the api request limit")
                    exit(1)
                
            done += 1
            if time.time() - last_time > 0.2:
                print(f"\r{100.0*(done/count):.2f}%", end=" ")
                last_time = time.time() 
        print(f"\r{100.0*(done/count):.2f}%", end=" ")
    print("")
    print(f"Done with zoom={zoom}\n")
            
print(count)