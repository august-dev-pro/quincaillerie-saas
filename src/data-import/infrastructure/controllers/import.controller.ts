import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import {
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
  ApiSecurity,
} from '@nestjs/swagger';
import { Express } from 'express';
import { extname } from 'path';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';
import { ImportService } from '../services/import.service';

@ApiTags('Uploads')
@Controller('upload')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiSecurity('x-api-key')
export class ImportController {
  constructor(private readonly importService: ImportService) {}
  @Post('excel')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads', // 📂 Sauvegarde temporaire des fichiers
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            file.fieldname + '-' + uniqueSuffix + extname(file.originalname),
          );
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(xls|xlsx)$/)) {
          return cb(
            new BadRequestException(
              'Seuls les fichiers Excel sont autorisés !',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data') // Indique que le corps est de type 'multipart/form-data'
  @ApiBody({
    description: 'Fichier Excel à importer',
    type: 'multipart/form-data',
    required: true, // Indique que le fichier est requis
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          //   description: 'Le fichier Excel à importer',
        },
      },
    },
  })
  //   @ApiQuery(file: File)
  @ApiResponse({ status: 201, description: 'Fichier reçu avec succès' })
  @ApiResponse({
    status: 400,
    description: 'Seuls les fichiers Excel sont autorisés',
  })
  async processExcel(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Aucun fichier reçu');
    }

    console.log(file);
    return await this.importService.processExcel(file);
  }
}
