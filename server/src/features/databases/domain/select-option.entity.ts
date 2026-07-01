export interface SelectOptionProps {
  id: string;
  propertyId: string;
  label: string;
  color: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export class SelectOption {
  readonly id: string;
  readonly propertyId: string;
  label: string;
  color: string;
  position: number;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: SelectOptionProps) {
    this.id = props.id;
    this.propertyId = props.propertyId;
    this.label = props.label;
    this.color = props.color;
    this.position = props.position;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  updateLabel(label: string): void {
    this.label = label;
    this.updatedAt = new Date();
  }

  updateColor(color: string): void {
    this.color = color;
    this.updatedAt = new Date();
  }
}
