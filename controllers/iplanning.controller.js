// FILE: iplanning.controller.js
import {
  getAllSchedules,
  getSchedulesByInstructor,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from "../services/instructorplanning.service.js";

const IPlanningController = {

  // GET /api/planning  → All schedules
  async getAll(req, res) {
    try {
      const schedules = await getAllSchedules();
      return res.status(200).json({ records: schedules });
    } catch (error) {
      console.error("[IPlanningController.getAll]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // GET /api/planning/:instructorId  → Schedules of one instructor
  async getByInstructor(req, res) {
    try {
      const instructorId = Number(req.params.instructorId);
      if (isNaN(instructorId) || instructorId <= 0) {
        return res.status(400).json({ message: "instructorId invalide" });
      }

      const schedules = await getSchedulesByInstructor(instructorId);
      return res.status(200).json(schedules);
    } catch (error) {
      console.error("[IPlanningController.getByInstructor]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // POST /api/planning
  async create(req, res) {
    try {
      const schedule = await createSchedule(req.body);
      return res.status(201).json({ 
        message: "Créneau créé avec succès", 
        data: schedule 
      });
    } catch (error) {
      console.error("[IPlanningController.create]", error);
      
      if (error.message === "TIME_SLOT_CONFLICT") {
        return res.status(409).json({ message: "Conflit de créneau" });
      }
      if (error.message.includes("INVALID")) {
        return res.status(400).json({ message: error.message });
      }

      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // PUT /api/planning/:id
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return res.status(400).json({ message: "ID invalide" });
      }

      const schedule = await updateSchedule(id, req.body);
      return res.status(200).json({ 
        message: "Créneau modifié avec succès", 
        data: schedule 
      });
    } catch (error) {
      console.error("[IPlanningController.update]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // DELETE /api/planning/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return res.status(400).json({ message: "ID invalide" });
      }

      await deleteSchedule(id);
      return res.status(200).json({ message: "Créneau supprimé avec succès" });
    } catch (error) {
      console.error("[IPlanningController.remove]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },
};

export default IPlanningController;