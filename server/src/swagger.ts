import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Greenly API', version: '1.0.0', description: '智能植物养护管理系统 API 文档' },
    servers: [{ url: 'http://localhost:3001/api', description: '本地开发' }],
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        User: { type: 'object', properties: { id: { type: 'string' }, email: { type: 'string' }, name: { type: 'string' }, avatar: { type: 'string' }, phone: { type: 'string' }, createdAt: { type: 'string' }, updatedAt: { type: 'string' } } },
        Plant: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, species: { type: 'string' }, image: { type: 'string' }, status: { type: 'string', enum: ['healthy', 'needs_care', 'sick'] }, health: { type: 'string', enum: ['excellent', 'good', 'fair', 'poor', 'warning'] }, location: { type: 'string' }, wateringFrequency: { type: 'integer' }, careLevel: { type: 'string' }, lightNeeds: { type: 'string' }, waterNeeds: { type: 'string' }, careTips: { type: 'array', items: { type: 'string' } }, lastWatered: { type: 'string' }, nextWatering: { type: 'string' }, notes: { type: 'string' }, description: { type: 'string' } } },
        CareTask: { type: 'object', properties: { id: { type: 'string' }, plantId: { type: 'string' }, title: { type: 'string' }, type: { type: 'string', enum: ['water', 'fertilize', 'prune', 'repot', 'other'] }, dueDate: { type: 'string' }, completed: { type: 'boolean' }, priority: { type: 'string', enum: ['high', 'medium', 'low'] } } },
        CarePlan: { type: 'object', properties: { id: { type: 'string' }, plantId: { type: 'string' }, title: { type: 'string' }, tasks: { type: 'array', items: { '$ref': '#/components/schemas/CareTask' } }, progress: { type: 'integer' } } },
        GrowthRecord: { type: 'object', properties: { id: { type: 'string' }, plantId: { type: 'string' }, image: { type: 'string' }, height: { type: 'number' }, leafCount: { type: 'integer' }, notes: { type: 'string' }, recordedAt: { type: 'string' } } },
        PlantEncyclopedia: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, species: { type: 'string' }, image: { type: 'string' }, description: { type: 'string' }, careLevel: { type: 'string' }, lightNeeds: { type: 'string' }, waterNeeds: { type: 'string' }, careTips: { type: 'array', items: { type: 'string' } } } },
      },
    },
    tags: [
      { name: 'Auth', description: '认证接口' },
      { name: 'Plants', description: '植物管理' },
      { name: 'Care', description: '养护管理' },
      { name: 'Encyclopedia', description: '植物百科' },
      { name: 'Growth', description: '生长记录' },
      { name: 'Stats', description: '数据统计' },
      { name: 'Upload', description: '文件上传' },
    ],
  },
  apis: [],
});
