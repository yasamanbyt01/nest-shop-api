import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { ReviewStatus } from '../enums/review-status.enum';

export type ReviewDocument = HydratedDocument<Review> & {
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class Review {
  @Prop()
  productId: number;

  @Prop()
  userId: number;

  @Prop()
  rating: number;

  @Prop()
  comment: string;

  // New customer submissions require moderation. Existing MongoDB documents
  // without this field are treated as approved for backwards compatibility.
  @Prop({
    type: String,
    enum: ReviewStatus,
    default: ReviewStatus.PENDING,
    index: true,
  })
  status: ReviewStatus;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
