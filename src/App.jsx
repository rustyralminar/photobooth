import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import Button from "@mui/material/Button";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import { styled } from "@mui/material/styles";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import BackgroundCapture from "./assets/bgcaptured.png";
import IconButton from "@mui/material/IconButton";

const api = axios.create({
  baseURL: "http://localhost/photobooth",
  headers: {
    "Content-Type": "application/json;multipart/form-data",
  },
});

const Item = styled(Paper)(({ theme }) => ({
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: "center",
  color: (theme.vars ?? theme).palette.text.secondary,
  ...theme.applyStyles("dark", {
    backgroundColor: "#1A2027",
  }),
}));

export default function App() {
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const saveImage = async (requestData) => {
    const response = await api.post("/index.php", {
      data: JSON.stringify(requestData),
    });

    return response.data;
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    // saveImage(imageSrc);
    setImgSrc((prevImgSrc) => [...prevImgSrc, imageSrc]);
    setIsCapturing(false);
    setCountdown(0);
  }, [webcamRef]);

  const handleCaptureWithTimer = useCallback(() => {
    if (isCapturing) {
      return;
    }

    setIsCapturing(true);
    setCountdown(3);

    const countdownInterval = setInterval(() => {
      setCountdown((prevCount) => {
        if (prevCount === 1) {
          clearInterval(countdownInterval);
        }
        return prevCount - 1;
      });
    }, 1000);

    const captureTimeout = setTimeout(() => {
      capture();
    }, 3000);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(captureTimeout);
    };
  }, [isCapturing, capture]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Check for the 'f' key (case-insensitive)
      if (event.key === "f" || event.key === "F") {
        // Prevent default browser behavior (e.g., search)
        event.preventDefault();
        handleCaptureWithTimer();
      }
    };

    // Attach the event listener to the whole document
    document.addEventListener("keydown", handleKeyDown);

    // Cleanup: Remove the event listener when the component unmounts
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleCaptureWithTimer]);

  const sortedItems = [...imgSrc].sort((a, b) => (a.index > b.index ? 1 : -1));

  return (
    <>
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2}>
          <Grid size={9}>
            <Stack direction="column" spacing={2} textAlign="center">
              <Item>
                <Typography variant="h2">MIS Photobooth</Typography>
              </Item>

              <div className="webcam-wrapper">
                <Webcam
                  className="webcam-video"
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  mirrored={false}
                />
                {isCapturing && countdown > 0 && (
                  <div className="countdown-overlay">
                    <span className="countdown-number">{countdown}</span>
                  </div>
                )}
              </div>

              <div>
                {/* {isCapturing ? (
                  countdown
                ) : (
                  <IconButton
                    color="warning"
                    size="large"
                    aria-label="camera"
                    // onClick={capture}
                    onClick={handleCaptureWithTimer}
                    hidden={true}
                  >
                    <CameraAltIcon />
                  </IconButton>
                )} */}
              </div>
            </Stack>
          </Grid>

          <Grid
            size={3}
            sx={{
              height: "98vh",
              overflowY: "auto",
              backgroundImage: `url(${BackgroundCapture})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              padding: "60px",
            }}
          >
            <ImageList variant="masonry" cols={1} gap={8}>
              {sortedItems.map((item, index) => (
                <ImageListItem key={index}>
                  <img src={item} key={index} loading="lazy" />
                </ImageListItem>
              ))}
            </ImageList>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
