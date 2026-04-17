// FILE: admin.controller.js
import { AdminService } from '../services/admin.service.js';

const AdminController = {

  // GET /admin
  async list(req, res) {
    try {
      const records = await AdminService.getAll();
      res.json({ records });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: error.message || 'Internal server error' });
    }
  },

  // GET /admin/:id
  async getById(req, res) {
    try {
      const id = Number(req.params.id);
      const record = await AdminService.getById(id);
      res.json(record);
    } catch (error) {
      console.error(error);
      res.status(404).json({ message: error.message || 'Admin not found' });
    }
  },

  // POST /admin
  async create(req, res) {
    try {
      const id = await AdminService.create(req.body);
      res.status(201).json({ id });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Creation failed' });
    }
  },

  // PUT /admin/:id
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await AdminService.update(id, req.body);
      res.json({ updated: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Update failed' });
    }
  },

  // DELETE /admin/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await AdminService.delete(id);
      res.json({ deleted: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Delete failed' });
    }
  }
};

export default AdminController;