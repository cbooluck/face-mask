window.addEventListener("load", async () => {
  const imageUpload = document.getElementById("imageUpload");
  const inputImage = document.getElementById("inputImage");
  const overlay = document.getElementById("overlay");
  const ctx = overlay.getContext("2d");

  // Load SSD Mobilenet + Landmarks
  await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
  await faceapi.nets.faceLandmark68Net.loadFromUri("/models");

  console.log("Models loaded");

  // Load your mask image
  const maskImg = new Image();
  maskImg.src = "./mask.png";
  await new Promise(res => maskImg.onload = res);

  imageUpload.addEventListener("change", async () => {
    const file = imageUpload.files[0];
    if (!file) return;

    inputImage.src = URL.createObjectURL(file);

    inputImage.onload = async () => {
      overlay.width = inputImage.width;
      overlay.height = inputImage.height;
      ctx.clearRect(0, 0, overlay.width, overlay.height);

      // Detect faces + landmarks using SSD detector
      const detections = await faceapi
        .detectAllFaces(inputImage, new faceapi.SsdMobilenetv1Options())
        .withFaceLandmarks();

      detections.forEach(det => {
        const box = det.detection.box;

        // FACE BOUNDING BOX VALUES
        const x = box.x;
        const y = box.y;
        const w = box.width;
        const h = box.height;

        // SCALE THE MASK
        const maskWidth = w * 1.2;
        const maskHeight = (maskImg.height / maskImg.width) * maskWidth;

        // Center mask on face
        const maskX = x - (maskWidth - w) / 2;
        const maskY = y - (maskHeight - h) / 2;

        // Draw the mask
        ctx.drawImage(maskImg, maskX, maskY, maskWidth, maskHeight);
      });
    };
  });
});
