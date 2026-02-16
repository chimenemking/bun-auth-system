import { UserModel } from "../models/user";

export const UserController = {
  async getAllUsers(user: any) {
    return Response.json(UserModel.findAll());
  },

  async deleteUser(id: string) {
    UserModel.delete(id);
    return Response.json({ message: "User deleted" });
  },

  async updateRole(id: string, req: Request) {
    const { role } = await req.json();
    UserModel.updateRole(id, role);
    return Response.json({ message: "Role updated" });
  }
};

