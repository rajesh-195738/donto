export type Project = {
  id: string;
  doctor_id: string;
  avatar: string;      // FINAL URL 
  title: string;
  description?: string;
  author: string;
   // 🔑 S3 KEYS
  preOpKey: string;
  postOpKey: string;
    // 🔑 DB URLS
  pre_op_image: string;   // FINAL URL
  post_op_image: string;  // FINAL URL
  category: string;
  likes: number;
  views: number;
};
