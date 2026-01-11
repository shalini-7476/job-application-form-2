const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    applicationDate: Date,
    position: String,
    empType: String,

    fullName: String,
    nationality: String,
    address: String,
    phone: String,
    email: String,
    dob: Date,
    bloodGroup: String,
    experience: String,
    aadhar: String,
    marital: String,

    education: [
      {
        degree: String,
        institute: String,
        year: String,
        grade: String,
        city: String
      }
    ],

    employment: [
      {
        company: String,
        position: String,
        year: String,
        reason: String
      }
    ],

    skills: [
      {
        skill: String,
        level: String,
        year: String,
        institute: String
      }
    ],

    family: [
      {
        name: String,
        relationship: String,
        occupation: String
      }
    ],

    emergency: [
      {
        name: String,
        relationship: String,
        occupation: String,
        qualification: String,
        city: String
      }
    ],

    joining: {
      joiningDate: Date,
      fees: String,
      installment1: Date,
      installment2: Date,
      installment3: Date
    },

    officeUse: {
      companyName: String,
      receivingPerson: String
    },

    bank: {
      bankName: String,
      ifsc: String,
      branch: String,
      accountNo: String
    },

    /* ================= FILE STORAGE ================= */

    photo: {
      originalName: String,
      storedName: String,
      path: String
    },

    resume: {
      originalName: String,
      storedName: String,
      path: String
    },

    /* This ensures both files share the SAME base name */
    fileBaseName: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
