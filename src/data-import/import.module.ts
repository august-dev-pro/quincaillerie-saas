import { Module } from '@nestjs/common';
import { ImportController } from './infrastructure/controllers/import.controller';
import { ImportService } from './infrastructure/services/import.service';

@Module({
  controllers: [ImportController],
  imports: [],
  exports: [],
  providers: [ImportService],
})
export class ImportModule {}
