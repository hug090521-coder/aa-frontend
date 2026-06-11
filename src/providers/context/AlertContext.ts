import { createContext } from "react";
import type { AlertContextType } from "../AlertProvider";

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export default AlertContext;