import { Injectable, Inject } from '@nestjs/common';
import { USER_REPOSITORY } from '../database.providers';
import { Credits } from '../common/constants/credits.constant';

@Injectable()
export class UsersService {
  constructor(@Inject(USER_REPOSITORY) private userModel: any) {}

  async findByEmail(email: string): Promise<any> {
    return this.userModel.findOne({ where: { email } });
  }

  async findById(id: string): Promise<any> {
    return this.userModel.findByPk(id);
  }

  async create(email: string, passwordHash: string): Promise<any> {
    return this.userModel.create({ email, passwordHash, credits: Credits.INITIAL_CREDITS });
  }

  async deductCredits(userId: string, cost: number): Promise<boolean> {
    const user = await this.userModel.findByPk(userId);
    if (!user || user.credits < cost) {
      return false;
    }
    user.credits -= cost;
    await user.save();
    return true;
  }

  async refundCredits(userId: string, cost: number): Promise<void> {
    const user = await this.userModel.findByPk(userId);
    if (user) {
      user.credits += cost;
      await user.save();
    }
  }

  async getBalance(userId: string): Promise<number> {
    const user = await this.userModel.findByPk(userId);
    return user ? user.credits : 0;
  }
}
