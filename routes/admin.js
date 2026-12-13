const router = require("express").Router();
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const Product = require("../models/product");
const auth = require("../middleware/auth");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({ storage: multer.memoryStorage() });

const uploadImg = (buf) =>
  new Promise((ok, no) => {
    cloudinary.uploader
      .upload_stream({ folder: "aksesuar" }, (e, r) =>
        e ? no(e) : ok(r.secure_url),
      )
      .end(buf);
  });

router.get("/login", (req, res) => res.render("admin/login"));

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (
    username === process.env.ADMIN_USER &&
    password === process.env.ADMIN_PASS
  ) {
    req.session.isAdmin = true;
    return res.redirect("/admin");
  }
  req.flash("error", "Login yoki parol xato");
  res.redirect("/admin/login");
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/admin/login"));
});

router.get("/", auth, async (req, res) => {
  const products = await Product.find().sort({ _id: -1 });
  res.render("admin/dashboard", { products });
});

router.get("/product/new", auth, (req, res) => {
  res.render("admin/form", { product: null });
});

router.post("/product/new", auth, upload.single("image"), async (req, res) => {
  const { name, category, price, description, inStock } = req.body;
  const image = req.file ? await uploadImg(req.file.buffer) : "";
  await Product.create({
    name,
    category,
    price: +price,
    description,
    image,
    inStock: !!inStock,
  });
  req.flash("success", "Mahsulot qo'shildi ✅");
  res.redirect("/admin");
});

router.get("/product/:id/edit", auth, async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.render("admin/form", { product });
});

router.post(
  "/product/:id/edit",
  auth,
  upload.single("image"),
  async (req, res) => {
    const { name, category, price, description, inStock } = req.body;
    const p = await Product.findById(req.params.id);
    p.name = name;
    p.category = category;
    p.price = +price;
    p.description = description;
    p.inStock = !!inStock;
    if (req.file) p.image = await uploadImg(req.file.buffer);
    await p.save();
    req.flash("success", "Yangilandi ✅");
    res.redirect("/admin");
  },
);

router.post("/product/:id/delete", auth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.flash("success", "O'chirildi 🗑️");
  res.redirect("/admin");
});

module.exports = router;
