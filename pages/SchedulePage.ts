import { BasePage } from './BasePage';

export class SchedulePage extends BasePage {
  async assignSchedule(todoContent: string, timeSlotId: string) {
    await this.goto('/schedule');
    const card = this.page.getByTestId(`todo-card-${todoContent}`);
    const slot = this.page.getByTestId(`time-slot-${timeSlotId}`);

    const cardBox = await card.boundingBox();
    const slotBox = await slot.boundingBox();
    if (!cardBox || !slotBox) throw new Error('드래그 대상 요소를 찾을 수 없음');

    // @dnd-kit: mouse 이벤트 시퀀스로 드래그 시뮬레이션
    const { mouse } = this.page;
    await mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
    await mouse.down();
    await mouse.move(slotBox.x + slotBox.width / 2, slotBox.y + slotBox.height / 2, {
      steps: 10,
    });
    await mouse.up();

    await this.page.waitForResponse((r) => r.url().includes('/api/schedules'));
  }

  async removeSchedule(todoId: number) {
    await this.page.waitForResponse(
      (r) =>
        r.url().includes(`/api/schedules/${todoId}`) && r.request().method() === 'DELETE',
    );
  }
}
