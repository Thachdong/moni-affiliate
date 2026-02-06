import { NotFoundException } from '@nestjs/common';
import {
  DataSource,
  EntityManager,
  EntityTarget,
  FindManyOptions,
  FindOneOptions,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { IPaginationResult } from '../interfaces/pagination-result.interface';

export abstract class BaseRepository<
  T extends ObjectLiteral,
> extends Repository<T> {
  protected _alias: string;

  constructor(
    private readonly entity: EntityTarget<T>,
    private readonly datasource: DataSource,
  ) {
    super(entity, datasource.createEntityManager());
    this._alias = (entity as ObjectLiteral).name.toLowerCase();
  }

  protected getManager(init?: EntityManager): EntityManager {
    return init ?? this.datasource.manager;
  }

  async findOneOrFail(
    option: FindOneOptions<T>,
    errorMessage = `Entity ${this._alias} not found`,
  ): Promise<T> {
    const entity = await this.findOne(option);

    if (!entity) {
      throw new NotFoundException(errorMessage);
    }

    return entity;
  }

  async findOneByIdOrFail(id: string, relations?: string[]) {
    const entity = await this.findOneOrFail({
      where: { id } as any,
      relations,
    });
    return entity;
  }

  async softDeleteById(id: string | number, em?: EntityManager): Promise<void> {
    const manager = this.getManager(em);
    const result = await manager.softDelete<T>(this.target, { id } as any);
    if (result.affected === 0) {
      throw new NotFoundException(`Entity with id ${id} not found`);
    }
  }

  async findAndCountPaginated(
    options?: FindManyOptions<T>,
    page = 1,
    limit = 10,
  ): Promise<IPaginationResult<T>> {
    const skip = (page - 1) * limit;
    const [items, total] = await this.findAndCount({
      ...options,
      skip,
      take: limit,
    });
    return { items, total };
  }

  getQueryBuilder(alias?: string, em?: EntityManager): SelectQueryBuilder<T> {
    const manager = this.getManager(em);
    return manager.createQueryBuilder(this.target, alias ?? this._alias);
  }

  async existsBy(criteria: Partial<T>): Promise<boolean> {
    return this.exists({ where: criteria as any });
  }
}
