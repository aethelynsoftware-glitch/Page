import type { Express } from "express";
import { createApplication } from "./application.js";

const { app } = createApplication();
const expressApp: Express = app;

export default expressApp;
