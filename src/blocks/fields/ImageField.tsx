import { ImagePicker } from '../../admin/ImagePicker';
import { asField } from './asField';

export const imageField = (label: string) => asField<string>(label, ImagePicker);
