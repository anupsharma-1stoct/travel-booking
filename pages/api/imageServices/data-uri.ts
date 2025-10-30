import path from "path";

import DatauriParser from 'datauri/parser';
import { DataURI } from "datauri/types";
const parser = new DatauriParser();

// dUri.format('.png', buffer);
const dataUri = (file: { originalname: string; buffer: DataURI.Input; }) => parser.format(path.extname(file.originalname).toString(), file.buffer);
export default dataUri