import { Module } from '@nestjs/common';
import { GroupsController } from './groups.controller';
import { GroupsRepository } from './groups.repository';
import { GroupsCoreService } from './services/groups-core.service';
import { GroupsCycleService } from './services/groups-cycle.service';
import { GroupsMembersService } from './services/groups-members.service';
import { GroupsTurnsService } from './services/groups-turns.service';
import { ActivityModule } from '../activity/activity.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [ActivityModule, NotificationsModule, WebsocketModule],
  controllers: [GroupsController],
  providers: [
    GroupsRepository,
    GroupsCoreService,
    GroupsCycleService,
    GroupsMembersService,
    GroupsTurnsService,
  ],
  exports: [
    GroupsCoreService,
    GroupsCycleService,
    GroupsMembersService,
    GroupsTurnsService,
  ],
})
export class GroupsModule {}
