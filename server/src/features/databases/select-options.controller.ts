import {
  Controller,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseFilters,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { DomainExceptionFilter } from '../../common/filters/domain-exception.filter';
import { CreateSelectOptionUseCase } from './application/use-cases/create-select-option.usecase';
import { UpdateSelectOptionUseCase } from './application/use-cases/update-select-option.usecase';
import { DeleteSelectOptionUseCase } from './application/use-cases/delete-select-option.usecase';
import { CreateSelectOptionDto } from './dto/requests/create-select-option.dto';
import { UpdateSelectOptionDto } from './dto/requests/update-select-option.dto';
import { SelectOptionResponseDto } from './dto/responses/select-option.response.dto';

@Controller()
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class SelectOptionsController {
  constructor(
    private readonly createOption: CreateSelectOptionUseCase,
    private readonly updateOption: UpdateSelectOptionUseCase,
    private readonly deleteOption: DeleteSelectOptionUseCase,
  ) {}

  @Post('properties/:propertyId/select-options')
  async create(
    @Param('propertyId') propertyId: string,
    @Body() dto: CreateSelectOptionDto,
  ): Promise<SelectOptionResponseDto> {
    const option = await this.createOption.execute({ propertyId, ...dto });
    return SelectOptionResponseDto.from(option);
  }

  @Patch('select-options/:id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateSelectOptionDto,
  ): Promise<SelectOptionResponseDto> {
    const option = await this.updateOption.execute({ optionId: id, ...dto });
    return SelectOptionResponseDto.from(option);
  }

  @Delete('select-options/:id')
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.deleteOption.execute({ optionId: id });
    return { success: true };
  }
}
