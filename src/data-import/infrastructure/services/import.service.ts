import * as XLSX from 'xlsx';
import {
  Injectable,
  InternalServerErrorException,
  UploadedFile,
} from '@nestjs/common';

@Injectable()
export class ImportService {
  constructor() {}

  async processExcel(@UploadedFile() file: Express.Multer.File) {
    try {
      // Lire le fichier Excel
      const workbook = XLSX.readFile(file.path);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Convertir la feuille en tableau JSON
      const data = XLSX.utils.sheet_to_json(sheet);

      // console.log(data);

      return { message: 'Fichier reçu et traité', data };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(
        `Erreur lors du traitement du fichier Excel: ${error.message}`,
      );
    }
  }
}
