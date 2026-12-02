import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import SparkApp from "./Spark.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SparkApp />
  </React.StrictMode>
);
