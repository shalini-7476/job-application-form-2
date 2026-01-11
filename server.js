const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const PDFDocument = require("pdfkit");
const Application = require("./models/Application");

const app = express();
const PORT = 3000;

/* ===============================
   MONGODB CONNECTION
================================ */
mongoose
  .connect("mongodb+srv://admin:admin123@cluster0.qdcum.mongodb.net/job_application_v2")
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch(err => console.error("MongoDB Connection Error:", err));

/* ===============================
   MIDDLEWARE
================================ */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

/* ===============================
   ENSURE DIRECTORIES
================================ */
const photoDir = path.join(__dirname, "uploads/photos");
const resumeDir = path.join(__dirname, "uploads/resumes");
const pdfDir = path.join(__dirname, "pdfs");

[photoDir, resumeDir, pdfDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

/* ===============================
   MULTER CONFIG (ALTERED)
================================ */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "photo") cb(null, photoDir);
    else cb(null, resumeDir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, safeName);
  }
});
const upload = multer({ storage });

/* ===============================
   SUBMIT FORM
================================ */
app.post(
  "/submit",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "resume", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const d = req.body;

      const saved = await new Application({
        applicationDate: d.applicationDate,
        position: d.position,
        empType: d.empType,
        fullName: d.fullName,
        nationality: d.nationality,
        address: d.address,
        phone: d.phone,
        email: d.email,
        dob: d.dob,
        bloodGroup: d.bloodGroup,
        experience: d.experience,
        aadhar: d.aadhar,
        marital: d.marital,

        education: [
          { degree: d.eduDegree1, institute: d.eduInstitute1, year: d.eduYear1, grade: d.eduGrade1, city: d.eduCity1 },
          { degree: d.eduDegree2, institute: d.eduInstitute2, year: d.eduYear2, grade: d.eduGrade2, city: d.eduCity2 },
          { degree: d.eduDegree3, institute: d.eduInstitute3, year: d.eduYear3, grade: d.eduGrade3, city: d.eduCity3 }
        ],

        employment: [
          { company: d.empCompany1, position: d.empPosition1, year: d.empYear1, reason: d.empReason1 },
          { company: d.empCompany2, position: d.empPosition2, year: d.empYear2, reason: d.empReason2 }
        ],

        skills: [
          { skill: d.skill1, level: d.level1, year: d.skillYear1, institute: d.skillInstitute1 },
          { skill: d.skill2, level: d.level2, year: d.skillYear2, institute: d.skillInstitute2 }
        ],

        family: [
          { name: d.familyName1, relationship: d.familyRelation1, occupation: d.familyOccupation1 },
          { name: d.familyName2, relationship: d.familyRelation2, occupation: d.familyOccupation2 }
        ],

        emergency: [
          { name: d.emName1, relationship: d.emRelation1, occupation: d.emOccupation1, qualification: d.emQualification1, city: d.emCity1 },
          { name: d.emName2, relationship: d.emRelation2, occupation: d.emOccupation2, qualification: d.emQualification2, city: d.emCity2 }
        ],

        joining: {
          joiningDate: d.joiningDate,
          fees: d.fees,
          installment1: d.installment1,
          installment2: d.installment2,
          installment3: d.installment3
        },

        officeUse: {
          companyName: d.companyName,
          receivingPerson: d.receivingPerson
        },

        bank: {
          bankName: d.bankName,
          ifsc: d.ifsc,
          branch: d.branch,
          accountNo: d.accountNo
        },

        photo: req.files.photo[0],
        resume: req.files.resume[0]
      }).save();

      /* ===============================
         PDF GENERATION (ALTERED)
      =============================== */
      const resumeFile = req.files.resume[0].originalname;
      const baseName = resumeFile.replace(/\.[^/.]+$/, "").replace(/\s+/g, "_");
      const pdfName = `${saved.fullName.replace(/\s+/g, "_")}.pdf`;
      const pdfPath = path.join(pdfDir, pdfName);

      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      const stream = fs.createWriteStream(pdfPath);
      doc.pipe(stream);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${pdfName}"`);
      doc.pipe(res);

      const PAGE_BOTTOM = doc.page.height - 60;
      let y = 120;

      const safe = v => (v ? v : "________________");
      const date = v => (v ? new Date(v).toLocaleDateString() : "____________");

      const drawHeader = showPhoto => {
        doc.rect(20, 20, 555, 802).stroke();

        if (fs.existsSync("public/logo.png"))
          doc.image("public/logo.png", 40, 30, { width: 70 });

        if (showPhoto && saved.photo?.path && fs.existsSync(saved.photo.path)) {
          doc.image(saved.photo.path, 460, 30, { width: 90, height: 110 });
        }

        doc.font("Helvetica-Bold").fontSize(16)
          .text("7S IQ PRIVATE LIMITED", { align: "center" });
        doc.fontSize(12).text("Application Form", { align: "center" });

        y = 150;
      };

      const checkPage = space => {
        if (y + space > PAGE_BOTTOM) {
          doc.addPage();
          drawHeader(false);
        }
      };

      const line = (label, value) => {
        checkPage(18);
        doc.font("Helvetica").fontSize(11)
          .text(`${label}: ${value}`, 40, y, { width: 480 });
        y += 18;
      };

      const section = title => {
        checkPage(25);
        doc.font("Helvetica-Bold").fontSize(12)
          .text(title, 40, y);
        y += 18;
      };

      drawHeader(true);

      section("Application Details");
      line("Date of Application", date(saved.applicationDate));
      line("Position Applied For", safe(saved.position));
      line("Employment Type", safe(saved.empType));

      section("Personal Information");
      line("Full Name", safe(saved.fullName));
      line("Nationality", safe(saved.nationality));
      line("Address", safe(saved.address));
      line("Phone Number", safe(saved.phone));
      line("Email ID", safe(saved.email));
      line("Date of Birth", date(saved.dob));
      line("Blood Group", safe(saved.bloodGroup));
      line("Experience", safe(saved.experience));
      line("Aadhaar Number", safe(saved.aadhar));
      line("Marital Status", safe(saved.marital));

      section("Educational Background");
      saved.education.forEach(e => {
        line("Degree", safe(e.degree));
        line("Institute", safe(e.institute));
        line("Year", safe(e.year));
        line("Grade", safe(e.grade));
        line("City", safe(e.city));
        y += 6;
      });

      section("Employment History");
      saved.employment.forEach(e => {
        line("Company", safe(e.company));
        line("Position", safe(e.position));
        line("Year", safe(e.year));
        line("Reason", safe(e.reason));
        y += 6;
      });

      section("Skills & Training");
      saved.skills.forEach(s => {
        line("Skill", safe(s.skill));
        line("Level", safe(s.level));
        line("Year", safe(s.year));
        line("Institute", safe(s.institute));
        y += 6;
      });

      section("Bank Details");
      line("Bank Name", safe(saved.bank.bankName));
      line("IFSC Code", safe(saved.bank.ifsc));
      line("Branch", safe(saved.bank.branch));
      line("Account Number", safe(saved.bank.accountNo));

      doc.end();

    } catch (err) {
      console.error(err);
      res.status(500).send("Error generating PDF");
    }
  }
);

/* ===============================
   SERVER START
================================ */
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:3000`);
});
