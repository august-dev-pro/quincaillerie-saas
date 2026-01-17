export class PaginationDto {
  page: number = 1;
  limit: number = 10;

  static create(page?: number, limit?: number): PaginationDto {
    const dto = new PaginationDto();
    dto.page = page && page > 0 ? page : 1;
    dto.limit = limit && limit > 0 ? limit : 10;
    return dto;
  }
}
