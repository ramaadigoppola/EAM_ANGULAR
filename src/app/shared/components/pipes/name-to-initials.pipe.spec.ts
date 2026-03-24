import { NameToInitialsPipe } from './name-to-initials.pipe';

describe('NameToInitialsPipe', () => {
  it('create an instance', () => {
    const pipe = new NameToInitialsPipe();
    expect(pipe).toBeTruthy();
  });
});
