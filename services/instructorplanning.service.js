// FILE: instructorplanning.service.js
import prisma from "../lib/prisma.js";

/**
 * scheduleDay convention:
 * 0 = Sunday, 1 = Monday, ..., 6 = Saturday
 */

// ========================
// ADMIN / GENERAL FUNCTIONS
// ========================

// Get ALL schedules (used when "Tous les moniteurs" is selected)
export const getAllSchedules = async () => {
  return await prisma.instructorSchedule.findMany({
    include: {
      instructor: {
        select: { 
          id: true, 
          firstName: true, 
          lastName: true 
        }
      }
    },
    orderBy: { startTime: "asc" }
  });
};

// Get schedules for ONE specific instructor
export const getSchedulesByInstructor = async (instructorId) => {
  return await prisma.instructorSchedule.findMany({
    where: { 
      instructorId: Number(instructorId) 
    },
    include: {
      instructor: {
        select: { 
          id: true, 
          firstName: true, 
          lastName: true 
        }
      }
    },
    orderBy: { startTime: "asc" }
  });
};

// Create a new schedule (time slot)
export const createSchedule = async (data) => {
  const startTime = new Date(data.startTime);
  const endTime = new Date(data.endTime);

  if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
    throw new Error("INVALID_DATE");
  }

  if (endTime <= startTime) {
    throw new Error("INVALID_TIME_RANGE");
  }

  const instructorId = Number(data.instructorId);
  const scheduleDay = startTime.getDay();

  // Check for time conflict
  const conflict = await prisma.instructorSchedule.findFirst({
    where: {
      instructorId,
      AND: [
        { startTime: { lt: endTime } },
        { endTime: { gt: startTime } },
      ],
    },
  });

  if (conflict) {
    throw new Error("TIME_SLOT_CONFLICT");
  }

  return await prisma.instructorSchedule.create({
    data: {
      scheduleDate: startTime,
      scheduleDay,
      startTime,
      endTime,
      isAvailable: data.isAvailable ?? true,
      instructorId,
    },
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
};

// Update a schedule
export const updateSchedule = async (id, data) => {
  const updateData = {};

  if (data.startTime) {
    const startTime = new Date(data.startTime);
    if (isNaN(startTime.getTime())) throw new Error("INVALID_START_TIME");
    updateData.scheduleDate = startTime;
    updateData.scheduleDay = startTime.getDay();
    updateData.startTime = startTime;
  }

  if (data.endTime) {
    const endTime = new Date(data.endTime);
    if (isNaN(endTime.getTime())) throw new Error("INVALID_END_TIME");
    updateData.endTime = endTime;
  }

  if (data.isAvailable !== undefined) {
    updateData.isAvailable = data.isAvailable;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.instructorSchedule.update({
    where: { id: Number(id) },
    data: updateData,
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
};

// Delete a schedule
export const deleteSchedule = async (id) => {
  return await prisma.instructorSchedule.delete({
    where: { id: Number(id) }
  });
};

// ========================
// OPTIONAL: MONITEUR & CANDIDAT FUNCTIONS (kept for future use)
// ========================

export const getMySchedule = async (instructorId) => {
  return await prisma.instructorSchedule.findMany({
    where: { instructorId: Number(instructorId) },
    orderBy: { startTime: "asc" }
  });
};

export const getAvailableSchedulesForCandidate = async (candidateId) => {
  const candidate = await prisma.candidate.findUnique({
    where: { id: Number(candidateId) },
    select: { instructorId: true }
  });

  if (!candidate?.instructorId) throw new Error("CANDIDATE_NOT_FOUND");

  return await prisma.instructorSchedule.findMany({
    where: {
      instructorId: candidate.instructorId,
      isAvailable: true,
    },
    orderBy: { startTime: "asc" }
  });
};