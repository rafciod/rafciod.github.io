import { NOW, buildRepository } from '../support/builders.ts';
import { expect, test } from '../support/test.ts';

const repository = buildRepository({ name: 'sample-project' });
const minutesLater = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

test.describe('Projects from GitHub', () => {
  test('lists own active repositories, without forks and archived ones', async ({ projects, mocks }) => {
    await mocks.repositories([
      buildRepository({ name: 'active', description: 'Still maintained', homepage: 'https://example.com/' }),
      buildRepository({ name: 'forked', fork: true }),
      buildRepository({ name: 'archived', archived: true }),
    ]);
    await projects.goto();

    await expect(projects.projects).toHaveCount(1);
    await expect(projects.project('active')).toContainText('Still maintained');
    await expect(projects.project('active')).toContainText('TypeScript');
    await expect(projects.project('active').getByRole('link', { name: 'strona projektu' })).toHaveAttribute(
      'href',
      'https://example.com/',
    );
  });

  test('explains when there are no public projects', async ({ projects, mocks }) => {
    await mocks.repositories([]);
    await projects.goto();

    await expect(projects.page.getByText('Nie ma tu jeszcze publicznych projektów.')).toBeVisible();
    await expect(projects.profileLink).toBeVisible();
  });

  test('points to the GitHub profile when the API is down', async ({ projects, mocks }) => {
    await mocks.repositoriesFail();
    await projects.goto();

    await expect(projects.page.getByText('GitHub chwilowo nie odpowiada.')).toBeVisible();
    await expect(projects.profileLink).toHaveAttribute('href', 'https://github.com/rafciod');
  });

  test('asks GitHub at most once an hour', async ({ projects, mocks }) => {
    await projects.goto();
    await expect(projects.projects).toHaveCount(1);

    await projects.page.clock.setFixedTime(minutesLater(59));
    await projects.page.reload();
    await expect(projects.projects).toHaveCount(1);
    expect(mocks.repositoryRequests).toBe(1);

    await projects.page.clock.setFixedTime(minutesLater(61));
    await projects.page.reload();
    await expect(projects.projects).toHaveCount(1);
    expect(mocks.repositoryRequests).toBe(2);
  });

  test('shows the last known projects when the API goes down later', async ({ projects, mocks }) => {
    await projects.goto();
    await expect(projects.project(repository.name)).toBeVisible();

    await mocks.repositoriesFail(403);
    await projects.page.clock.setFixedTime(minutesLater(120));
    await projects.page.reload();

    await expect(projects.project(repository.name)).toBeVisible();
  });
});

test.describe('Project README', () => {
  test('is loaded when opened', async ({ projects, mocks }) => {
    await mocks.readme(repository, '<h1>Read me</h1><p>How to run it</p>');
    await projects.goto();
    await expect(projects.page.getByText('How to run it')).toBeHidden();

    await projects.toggleReadme(repository.name);
    await expect(projects.page.getByText('How to run it')).toBeVisible();
  });

  test('explains when the project has none', async ({ projects, mocks }) => {
    await mocks.readmeFails(repository, 404);
    await projects.goto();
    await projects.toggleReadme(repository.name);

    await expect(projects.page.getByText('Ten projekt nie ma README.')).toBeVisible();
  });

  test('can be retried after an error', async ({ projects, mocks }) => {
    await mocks.readmeFails(repository, 500);
    await projects.goto();
    await projects.toggleReadme(repository.name);
    await expect(projects.page.getByText('Nie udało się wczytać README.')).toBeVisible();

    await mocks.readme(repository, '<p>Loaded this time</p>');
    await projects.toggleReadme(repository.name);
    await projects.toggleReadme(repository.name);
    await expect(projects.page.getByText('Loaded this time')).toBeVisible();
  });

  test('cannot run scripts on the site', async ({ projects, mocks }) => {
    await mocks.readme(
      repository,
      `<p>Safe text</p>
       <script>window.compromised = true</script>
       <img src="data:image/png;base64,x" alt="inline" onerror="window.compromised = true">
       <iframe srcdoc="<script>parent.compromised = true</script>"></iframe>
       <a href="javascript:window.compromised = true">bad link</a>`,
    );
    await projects.goto();
    await projects.toggleReadme(repository.name);
    await expect(projects.page.getByText('Safe text')).toBeVisible();

    const readme = projects.project(repository.name);
    await expect(readme.locator('script, iframe, [onerror]')).toHaveCount(0);
    await expect(readme.getByText('bad link')).not.toHaveAttribute('href');
    expect(await projects.page.evaluate(() => 'compromised' in window)).toBe(false);
  });

  test('has relative links and images pointed at the repository', async ({ projects, mocks }) => {
    const image = 'https://raw.githubusercontent.com/rafciod/sample-project/main/docs/shot.png';
    await projects.page.route(image, (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg/>' }));
    await mocks.readme(repository, '<a href="LICENSE">License</a><img src="docs/shot.png" alt="Screenshot">');
    await projects.goto();
    await projects.toggleReadme(repository.name);

    await expect(projects.page.getByRole('link', { name: 'License' })).toHaveAttribute(
      'href',
      'https://github.com/rafciod/sample-project/blob/main/LICENSE',
    );
    await expect(projects.page.getByAltText('Screenshot')).toHaveAttribute('src', image);
  });
});
