// const express = require("express");
// const mongoose = require("mongoose");
// const bcrypt = require("bcryptjs");
// const cors = require("cors");
// const bodyParser = require("body-parser");

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Middleware
// app.use(cors());
// app.use(bodyParser.json());

// // MongoDB Connection
// mongoose.connect("mongodb://localhost:27017/invigilationDB", {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
// }).then(() => console.log("✅ Connected to MongoDB: invigilationDB"))
//   .catch(err => console.error("❌ MongoDB connection error:", err));

// // ✅ User Schema (For Faculty & Admin)
// const userSchema = new mongoose.Schema({
//     username: String,
//     password: String,
//     role: { type: String, enum: ["faculty", "admin"], required: true },
// });

// const User = mongoose.model("User", userSchema);

// // ✅ Faculty Schema
// const FacultySchema = new mongoose.Schema({
//     name: String,
//     email: String,
//     department: String,
//     password: String,
//     role: { type: String, default: "faculty" },
// });

// const Faculty = mongoose.model("Faculty", FacultySchema);

// // ✅ Invigilation Schema
// const InvigilationSchema = new mongoose.Schema({
//     faculty_id: mongoose.Schema.Types.ObjectId,
//     exam_name: String,
//     exam_date: String,
//     exam_time: String,
//     hall_no: String,
//     status: { type: String, default: "Assigned" },
// });

// const Invigilation = mongoose.model("Invigilation", InvigilationSchema);

// // ✅ Notification Schema
// const NotificationSchema = new mongoose.Schema({
//     faculty_id: mongoose.Schema.Types.ObjectId,
//     message: String,
//     status: { type: String, default: "Unread" },
// });

// const Notification = mongoose.model("Notification", NotificationSchema);

// // ✅ Invigilator Schema
// const InvigilatorSchema = new mongoose.Schema({
//     name: String,
//     email: String,
//     assignedRoom: String,
//     status: { type: String, enum: ["Pending", "Assigned", "Completed"], default: "Pending" },
// });

// const Invigilator = mongoose.model("Invigilator", InvigilatorSchema);

// // ✅ Hardcoded Admin Credentials
// const ADMIN_CREDENTIALS = {
//     username: "admin",
//     password: "admin123",
// };

// // ✅ Faculty Registration API
// app.post("/register", async (req, res) => {
//     try {
//         const { username, password, confirmPassword, role } = req.body;
//         if (role === "admin") return res.status(400).json({ message: "Admin registration is not allowed" });

//         if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });

//         const hashedPassword = await bcrypt.hash(password, 10);
//         const newUser = new User({ username, password: hashedPassword, role });

//         await newUser.save();
//         res.status(201).json({ message: "User registered successfully" });
//     } catch (err) {
//         res.status(500).json({ message: "Error registering user", error: err.message });
//     }
// });

// // ✅ Login API (Admin & Faculty)
// app.post("/login", async (req, res) => {
//     try {
//         const { username, password, role } = req.body;

//         if (role === "admin") {
//             if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
//                 return res.status(200).json({ message: "Admin login successful", role });
//             }
//             return res.status(400).json({ message: "Invalid admin credentials" });
//         } else {
//             const user = await User.findOne({ username });
//             if (!user) return res.status(400).json({ message: "User not found" });

//             const isMatch = await bcrypt.compare(password, user.password);
//             if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

//             res.status(200).json({ message: "Faculty login successful", role });
//         }
//     } catch (err) {
//         res.status(500).json({ message: "Login error", error: err.message });
//     }
// });

// // ✅ API to Assign Invigilation
// app.post("/api/admin/assign", async (req, res) => {
//     try {
//         const { faculty_id, exam_name, exam_date, exam_time, hall_no } = req.body;
//         const newInvigilation = new Invigilation({
//             faculty_id,
//             exam_name,
//             exam_date,
//             exam_time,
//             hall_no,
//             status: "Assigned",
//         });
//         await newInvigilation.save();

//         // Send Notification
//         const notification = new Notification({
//             faculty_id,
//             message: `You have been assigned invigilation for ${exam_name} on ${exam_date}.`,
//             status: "Unread",
//         });
//         await notification.save();

//         res.status(200).json({ message: "Invigilation assigned successfully!" });
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// // ✅ API to Fetch Faculty Invigilations
// app.get("/api/faculty/:id/invigilations", async (req, res) => {
//     try {
//         const { id } = req.params;
//         const invigilations = await Invigilation.find({ faculty_id: id });
//         res.status(200).json(invigilations);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// // ✅ API to Fetch Faculty Notifications
// app.get("/api/faculty/:id/notifications", async (req, res) => {
//     try {
//         const { id } = req.params;
//         const notifications = await Notification.find({ faculty_id: id, status: "Unread" });
//         res.status(200).json(notifications);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// // ✅ API to Assign Invigilator
// app.post("/assign", async (req, res) => {
//     try {
//         const { name, email, assignedRoom } = req.body;
//         const newInvigilator = new Invigilator({ name, email, assignedRoom, status: "Assigned" });
//         await newInvigilator.save();
//         res.status(201).json({ message: "Invigilator assigned successfully", newInvigilator });
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });

// // ✅ API to Get All Invigilators
// app.get("/invigilators", async (req, res) => {
//     try {
//         const invigilators = await Invigilator.find();
//         res.json(invigilators);
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });

// // ✅ API to Update Invigilator Status
// app.put("/update-status/:id", async (req, res) => {
//     try {
//         const { status } = req.body;
//         const updatedInvigilator = await Invigilator.findByIdAndUpdate(req.params.id, { status }, { new: true });
//         res.json({ message: "Status updated successfully", updatedInvigilator });
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });

// // ✅ API to Delete Invigilator
// app.delete("/delete/:id", async (req, res) => {
//     try {
//         await Invigilator.findByIdAndDelete(req.params.id);
//         res.json({ message: "Invigilator removed successfully" });
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });

// // ✅ Start Server
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));


const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect("mongodb://localhost:27017/invigilationDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => console.log("✅ Connected to MongoDB: invigilationDB"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// ✅ User Schema (For Faculty & Admin)
const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    role: { type: String, enum: ["faculty", "admin"], required: true },
});

const User = mongoose.model("User", userSchema);

// ✅ Faculty Schema
const FacultySchema = new mongoose.Schema({
    name: String,
    email: String,
    department: String,
    password: String,
    role: { type: String, default: "faculty" },
});

const Faculty = mongoose.model("Faculty", FacultySchema);

// ✅ Invigilation Schema
const InvigilationSchema = new mongoose.Schema({
    faculty_id: mongoose.Schema.Types.ObjectId,
    exam_name: String,
    exam_date: String,
    exam_time: String,
    hall_no: String,
    status: { type: String, default: "Assigned" },
});

const Invigilation = mongoose.model("Invigilation", InvigilationSchema);

// ✅ Notification Schema
const NotificationSchema = new mongoose.Schema({
    faculty_id: mongoose.Schema.Types.ObjectId,
    message: String,
    status: { type: String, default: "Unread" },
});

const Notification = mongoose.model("Notification", NotificationSchema);

// ✅ Invigilator Schema
const InvigilatorSchema = new mongoose.Schema({
    name: String,
    email: String,
    assignedRoom: String,
    status: { type: String, enum: ["Pending", "Assigned", "Completed"], default: "Pending" },
});

const Invigilator = mongoose.model("Invigilator", InvigilatorSchema);

// ✅ Hardcoded Admin Credentials
const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "admin123",
};

// ✅ Faculty Registration API
app.post("/register", async (req, res) => {
    try {
        const { username, password, confirmPassword } = req.body;

        if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });

        const existingUser = await User.findOne({ username });
        if (existingUser) return res.status(400).json({ message: "Username already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ username, password: hashedPassword, role: "faculty" });

        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        console.error("Registration Error:", err);
        res.status(500).json({ message: "Error registering user", error: err.message });
    }
});


// ✅ Login API (Admin & Faculty)
app.post("/login", async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (role === "admin") {
            if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
                return res.status(200).json({ message: "Admin login successful", role });
            }
            return res.status(400).json({ message: "Invalid admin credentials" });
        } else {
            const user = await User.findOne({ username });
            if (!user) return res.status(400).json({ message: "User not found" });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

            res.status(200).json({ message: "Faculty login successful", role });
        }
    } catch (err) {
        res.status(500).json({ message: "Login error", error: err.message });
    }
});

// ✅ API to Assign Invigilation
app.post("/api/admin/assign", async (req, res) => {
    try {
        const { faculty_id, exam_name, exam_date, exam_time, hall_no } = req.body;
        const newInvigilation = new Invigilation({
            faculty_id,
            exam_name,
            exam_date,
            exam_time,
            hall_no,
            status: "Assigned",
        });
        await newInvigilation.save();

        // Send Notification
        const notification = new Notification({
            faculty_id,
            message: `You have been assigned invigilation for ${exam_name} on ${exam_date}.,
            status: "Unread"`,
        });
        await notification.save();

        res.status(200).json({ message: "Invigilation assigned successfully!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ✅ API to Fetch Faculty Invigilations
app.get("/api/faculty/:id/invigilations", async (req, res) => {
    try {
        const { id } = req.params;
        const invigilations = await Invigilation.find({ faculty_id: id });
        res.status(200).json(invigilations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ✅ API to Fetch Faculty Notifications
app.get("/api/faculty/:id/notifications", async (req, res) => {
    try {
        const { id } = req.params;
        const notifications = await Notification.find({ faculty_id: id, status: "Unread" });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ✅ API to Assign Invigilator
app.post("/assign", async (req, res) => {
    try {
        const { name, email, assignedRoom } = req.body;
        const newInvigilator = new Invigilator({ name, email, assignedRoom, status: "Assigned" });
        await newInvigilator.save();
        res.status(201).json({ message: "Invigilator assigned successfully", newInvigilator });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ API to Get All Invigilators
app.get("/invigilators", async (req, res) => {
    try {
        const invigilators = await Invigilator.find();
        res.json(invigilators);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ API to Update Invigilator Status
app.put("/update-status/:id", async (req, res) => {
    try {
        const { status } = req.body;
        const updatedInvigilator = await Invigilator.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.json({ message: "Status updated successfully", updatedInvigilator });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ API to Delete Invigilator
app.delete("/delete/:id", async (req, res) => {
    try {
        await Invigilator.findByIdAndDelete(req.params.id);
        res.json({ message: "Invigilator removed successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ✅ Start Server
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));