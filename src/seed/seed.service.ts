import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { UserRole } from '../common/enums/user-role.enum';

/** Valeurs de repli uniquement en dev local. Sur Vercel/production, définir les variables d'environnement. */
const DEFAULT_EMAIL = 'tobiemba@gmail.com';
const DEFAULT_NOM = 'Tobie';
const DEFAULT_PASSWORD = '@Ekass1996';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.seedDefaultSuperUser();
    } catch (err) {
      this.logger.error(
        `Seed super utilisateur échoué (vérifier DB et variables d\'environnement): ${err instanceof Error ? err.message : String(err)}`,
      );
      // Ne pas faire échouer le démarrage de l'app (important pour Vercel)
    }
  }

  private async seedDefaultSuperUser(): Promise<void> {
    const isVercel = !!this.configService.get<string>('VERCEL');
    const email =
      this.configService.get<string>('DEFAULT_SUPER_USER_EMAIL') || DEFAULT_EMAIL;
    const nom =
      this.configService.get<string>('DEFAULT_SUPER_USER_NOM') || DEFAULT_NOM;
    const password =
      this.configService.get<string>('DEFAULT_SUPER_USER_PASSWORD') || DEFAULT_PASSWORD;

    if (isVercel && !this.configService.get<string>('DEFAULT_SUPER_USER_PASSWORD')) {
      this.logger.warn(
        'Sur Vercel, définir DEFAULT_SUPER_USER_EMAIL et DEFAULT_SUPER_USER_PASSWORD dans les variables d\'environnement pour le super utilisateur.',
      );
    }

    const existing = await this.userService.findByEmail(email);
    if (existing) {
      if (!existing.passwordHash) {
        const passwordHash = await bcrypt.hash(password, 10);
        await this.userService.setPassword(existing.id, passwordHash);
        this.logger.log(`Mot de passe du super utilisateur défini: ${email}`);
      } else if (this.configService.get<string>('FORCE_UPDATE_SUPER_USER_PASSWORD') === 'true') {
        const passwordHash = await bcrypt.hash(password, 10);
        await this.userService.setPassword(existing.id, passwordHash);
        this.logger.log(`Mot de passe du super utilisateur mis à jour (FORCE): ${email}`);
      } else {
        this.logger.log(`Super utilisateur par défaut déjà présent: ${email}`);
      }
      return;
    }

    await this.userService.create({
      role: UserRole.SUPER_USER,
      nom,
      email,
      password,
    });
    this.logger.log(`Super utilisateur par défaut créé: ${email}`);
  }
}
