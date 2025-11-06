import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './auth.entity';

@Entity({ name: 'user_api_keys' })
export class UserApiKey {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.apiKeys, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'open_ai_key', type: 'text', nullable: true })
  openAiKey?: string;

  @Column({
    name: 'twilio_account_sid',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  twilioAccountSid?: string;

  @Column({
    name: 'twilio_auth_token_encrypted',
    type: 'text',
    nullable: true,
  })
  twilioAuthTokenEncrypted?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
