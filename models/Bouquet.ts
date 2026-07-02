import mongoose, { Schema, Document, Model } from "mongoose";

export interface FlowerSelection {
  name: string;
  count: number;
}

export interface IBouquet extends Document {
  id: string;
  recipient: string;
  sender: string;
  message: string;
  flowers: FlowerSelection[];
  mode: "color" | "mono";
  createdAt: Date;
}

const FlowerSelectionSchema = new Schema<FlowerSelection>({
  name: { type: String, required: true },
  count: { type: Number, required: true, min: 1 },
});

const BouquetSchema = new Schema<IBouquet>(
  {
    id: { type: String, required: true, unique: true, index: true },
    recipient: { type: String, required: true, trim: true },
    sender: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    flowers: { type: [FlowerSelectionSchema], required: true },
    mode: { type: String, enum: ["color", "mono"], default: "color" },
  },
  {
    timestamps: true,
  }
);

const Bouquet: Model<IBouquet> =
  mongoose.models.Bouquet ||
  mongoose.model<IBouquet>("Bouquet", BouquetSchema);

export default Bouquet;
