// FILE: session.service.js  (backend)
// FIX: All query methods now include candidate + instructor via Prisma `include`,
//      so the frontend getCandidateName() / getInstructorName() helpers work correctly.

import prisma from "../lib/prisma.js";

const SESSION_INCLUDE = {
  candidate: {
    select: { id: true, firstName: true, lastName: true }
  },
  instructor: {
    select: { id: true, firstName: true, lastName: true }
  }
};

// GET ALL  – supports optional ?join=candidate&join=instructor (already handled by include above)
export const getAllSessions = async () => {
  return await prisma.session.findMany({
    include: SESSION_INCLUDE,
    orderBy: { start_time: "asc" }
  });
};

// GET ONE
export const getSessionById = async (id) => {
  return await prisma.session.findUnique({
    where: { id: Number(id) },
    include: SESSION_INCLUDE
  });
};

// GET by instructor
export const getSessionsByInstructor = async (instructorId) => {
  return await prisma.session.findMany({
    where: { instructor_id: Number(instructorId) },
    include: SESSION_INCLUDE,
    orderBy: { start_time: "asc" }
  });
};

// GET by candidate
export const getSessionsByCandidate = async (candidateId) => {
  return await prisma.session.findMany({
    where: { candidate_id: Number(candidateId) },
    include: SESSION_INCLUDE,
    orderBy: { start_time: "asc" }
  });
};

// CREATE
export const createSession = async (data) => {
  const start_time = new Date(data.start_time);
  const end_time   = new Date(data.end_time);

  if (isNaN(start_time.getTime()) || isNaN(end_time.getTime())) {
    throw new Error("INVALID_DATE");
  }
  if (end_time <= start_time) {
    throw new Error("INVALID_TIME_RANGE");
  }

  return await prisma.session.create({
    data: {
      candidate_id:  Number(data.candidate_id),
      instructor_id: Number(data.instructor_id),
      start_time,
      end_time,
      type_session: data.type_session || "Conduite",
      status:       data.status       || "Planifiée",
    },
    include: SESSION_INCLUDE
  });
};

// UPDATE
export const updateSession = async (id, data) => {
  const updateData = {};

  if (data.start_time) {
    const d = new Date(data.start_time);
    if (isNaN(d.getTime())) throw new Error("INVALID_START_TIME");
    updateData.start_time = d;
  }
  if (data.end_time) {
    const d = new Date(data.end_time);
    if (isNaN(d.getTime())) throw new Error("INVALID_END_TIME");
    updateData.end_time = d;
  }
  if (data.candidate_id  != null) updateData.candidate_id  = Number(data.candidate_id);
  if (data.instructor_id != null) updateData.instructor_id = Number(data.instructor_id);
  if (data.type_session)          updateData.type_session  = data.type_session;
  if (data.status)                updateData.status        = data.status;

  if (Object.keys(updateData).length === 0) throw new Error("NO_DATA_TO_UPDATE");

  return await prisma.session.update({
    where:   { id: Number(id) },
    data:    updateData,
    include: SESSION_INCLUDE      // ← always return the joined objects
  });
};

// DELETE
export const deleteSession = async (id) => {
  return await prisma.session.delete({
    where: { id: Number(id) }
  });
};
