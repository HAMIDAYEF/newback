// FILE: session.controller.js
import {
  getAllSessions,
  getSessionById,
  getSessionsByInstructor,
  getSessionsByCandidate,
  createSession,
  updateSession,
  deleteSession,
} from "../services/session.service.js";

// GET /api/session  →  Tous les sessions (avec candidate + instructor)
export const getAllSessionsController = async (req, res) => {
  try {
    const sessions = await getAllSessions();
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/:id
export const getSessionByIdController = async (req, res) => {
  try {
    const session = await getSessionById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: "Séance non trouvée" });
    }
    return res.status(200).json(session);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/instructor/:instructorId
export const getSessionsByInstructorController = async (req, res) => {
  try {
    const sessions = await getSessionsByInstructor(req.params.instructorId);
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/candidate/:candidateId   (optionnel, pour le candidat)
export const getSessionsByCandidateController = async (req, res) => {
  try {
    const sessions = await getSessionsByCandidate(req.params.candidateId);
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// POST /api/session
export const createSessionController = async (req, res) => {
  try {
    const session = await createSession(req.body);
    return res.status(201).json({
      message: "Séance créée avec succès",
      session
    });
  } catch (error) {
    console.error(error);
    const status = error.message === "INVALID_DATE" || error.message === "INVALID_TIME_RANGE" ? 400 : 500;
    return res.status(status).json({
      message: error.message || "Erreur lors de la création de la séance",
      error: error.message
    });
  }
};

// PUT /api/session/:id
export const updateSessionController = async (req, res) => {
  try {
    const session = await updateSession(req.params.id, req.body);
    return res.status(200).json({
      message: "Séance mise à jour avec succès",
      session
    });
  } catch (error) {
    console.error(error);
    const status = error.message.includes("INVALID") ? 400 : 500;
    return res.status(status).json({
      message: error.message || "Erreur lors de la mise à jour",
      error: error.message
    });
  }
};

// DELETE /api/session/:id
export const deleteSessionController = async (req, res) => {
  try {
    await deleteSession(req.params.id);
    return res.status(200).json({ 
      message: "Séance supprimée avec succès" 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ 
      message: "Erreur lors de la suppression de la séance",
      error: error.message 
    });
  }
};