import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Saúde')
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'Verificar disponibilidade da API' })
  @ApiOkResponse({ description: 'Serviço operacional.' })
  check() {
    return {
      status: 'ok',
      service: 'userflow-backend',
      timestamp: new Date().toISOString(),
    };
  }
}
