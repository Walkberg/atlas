import { Controller, Post, Patch, Delete, Body, Param, UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { DomainExceptionFilter } from '../../common/filters/domain-exception.filter';
import { AddPropertyUseCase } from './application/use-cases/add-property.usecase';
import { UpdatePropertyUseCase } from './application/use-cases/update-property.usecase';
import { DeletePropertyUseCase } from './application/use-cases/delete-property.usecase';
import { AddPropertyDto } from './dto/requests/add-property.dto';
import { UpdatePropertyDto } from './dto/requests/update-property.dto';
import { PropertyResponseDto } from './dto/responses/property.response.dto';

@Controller()
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class PropertiesController {
  constructor(
    private readonly addProperty: AddPropertyUseCase,
    private readonly updateProperty: UpdatePropertyUseCase,
    private readonly deleteProperty: DeletePropertyUseCase,
  ) {}

  @Post('databases/:id/properties')
  async create(
    @Param('id') databaseId: string,
    @Body() dto: AddPropertyDto,
  ): Promise<PropertyResponseDto> {
    const prop = await this.addProperty.execute({ databaseId, ...dto });
    return PropertyResponseDto.from(prop);
  }

  @Patch('properties/:id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePropertyDto,
  ): Promise<PropertyResponseDto> {
    const prop = await this.updateProperty.execute({ propertyId: id, ...dto });
    return PropertyResponseDto.from(prop);
  }

  @Delete('properties/:id')
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.deleteProperty.execute({ propertyId: id });
    return { success: true };
  }
}
