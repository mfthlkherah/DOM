"use strict";

const patientForm = document.querySelector("#patient-form");
const patientList = document.querySelector("#patient-list");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");
const recordInput = document.querySelector("#medical-record");
const birthDateInput = document.querySelector("#birth-date");

let patients = [];

document.querySelector("#current-date").textContent = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());
document.querySelector("#current-year").textContent = new Date().getFullYear();
const today = new Date();
birthDateInput.max = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

// Membuat setiap sel dan tombol dengan DOM API; textContent menjaga input tetap berupa teks biasa.
function createPatientRow(patient) {
  const row = document.createElement("tr");
  const recordCell = document.createElement("td");
  const nameCell = document.createElement("td");
  const birthDateCell = document.createElement("td");
  const genderCell = document.createElement("td");
  const complaintCell = document.createElement("td");
  const actionCell = document.createElement("td");
  const genderBadge = document.createElement("span");
  const deleteButton = document.createElement("button");

  recordCell.className = "record-cell";
  recordCell.textContent = patient.medicalRecord;
  nameCell.className = "name-cell";
  nameCell.textContent = patient.name;
  birthDateCell.textContent = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${patient.birthDate}T00:00:00Z`));
  genderBadge.className = patient.gender === "Perempuan" ? "gender-badge gender-female" : "gender-badge";
  genderBadge.textContent = patient.gender;
  genderCell.appendChild(genderBadge);
  complaintCell.className = "complaint-cell";
  complaintCell.textContent = patient.complaint;

  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "Hapus";
  deleteButton.setAttribute("aria-label", `Hapus data pasien ${patient.name}`);
  deleteButton.addEventListener("click", () => {
    patients = patients.filter((item) => item.id !== patient.id);
    renderPatients();
  });
  actionCell.appendChild(deleteButton);

  row.appendChild(recordCell);
  row.appendChild(nameCell);
  row.appendChild(birthDateCell);
  row.appendChild(genderCell);
  row.appendChild(complaintCell);
  row.appendChild(actionCell);
  return row;
}

// Menggambar ulang tabel dan memperbarui angka ringkasan dari daftar pasien terkini.
function renderPatients() {
  patientList.replaceChildren();
  patients.forEach((patient) => {
    patientList.appendChild(createPatientRow(patient));
  });

  const maleCount = patients.filter((patient) => patient.gender === "Laki-laki").length;
  const femaleCount = patients.filter((patient) => patient.gender === "Perempuan").length;
  document.querySelector("#total-patients").textContent = patients.length;
  document.querySelector("#male-patients").textContent = maleCount;
  document.querySelector("#female-patients").textContent = femaleCount;
  document.querySelector("#patient-count").textContent = `${patients.length} pasien`;
  emptyState.hidden = patients.length > 0;
}

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  if (!patientForm.reportValidity()) {
    return;
  }

  const formData = new FormData(patientForm);
  const medicalRecord = formData.get("medicalRecord").trim();
  const isDuplicate = patients.some(
    (patient) => patient.medicalRecord.toLocaleLowerCase("id-ID") === medicalRecord.toLocaleLowerCase("id-ID"),
  );

  if (isDuplicate) {
    formMessage.textContent = "No. RM sudah terdaftar. Gunakan nomor rekam medis yang berbeda.";
    recordInput.focus();
    return;
  }

  patients.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    medicalRecord,
    name: formData.get("name").trim(),
    birthDate: formData.get("birthDate"),
    gender: formData.get("gender"),
    complaint: formData.get("complaint").trim(),
  });

  renderPatients();
  patientForm.reset();
  formMessage.textContent = "Data pasien berhasil ditambahkan.";
});

renderPatients();
