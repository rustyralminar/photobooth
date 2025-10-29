import axios from "axios";
import { useCallback, useRef, useState } from "react";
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

  const saveImage = async (requestData) => {
    const response = await api.post("/index.php", {
      data: JSON.stringify(requestData),
    });

    return response.data;
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    saveImage(imageSrc);
    setImgSrc((prevImgSrc) => [...prevImgSrc, imageSrc]);
  }, [webcamRef]);

  const sortedItems = [...imgSrc].sort((a, b) => (a.index > b.index ? 1 : -1));

  return (
    <>
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2}>
          <Grid size={9}>
            <Stack direction="column" spacing={2} textAlign="center">
              <Item>
                <Typography variant="h2">MIS</Typography>
              </Item>
              <Item>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  mirrored={false}
                  sx={{
                    width: "100%",
                    height: "50vh",
                    objectFit: "cover",
                  }}
                />
              </Item>
              <Item>
                <Button
                  variant="contained"
                  startIcon={<CameraAltIcon />}
                  onClick={capture}>
                  Capture
                </Button>
              </Item>
            </Stack>
          </Grid>
          <Grid size={3} sx={{ height: "95vh", overflowY: "auto" }}>
            <ImageList variant="masonry" cols={1} gap={8}>
              {sortedItems.map((item, index) => (
                <ImageListItem key={index}>
                  <img src={item} key={index} loading="lazy" width={248} />
                </ImageListItem>
              ))}
            </ImageList>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
