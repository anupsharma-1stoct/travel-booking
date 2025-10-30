import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();


function checkFileType(file: { originalname: any; mimetype: string; }, cb: (arg0: any, arg1: boolean) => void) {
  const filetypes = /jpg|jpeg|png/;
  const extname = filetypes.test(
    path.extname(file.originalname).toLocaleLowerCase()
  );
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    return cb(('Not supported file type!'), false);
  }
}
const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});
export default upload